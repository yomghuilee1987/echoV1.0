// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()
const _ = db.command

/**
 * crushAdd - 添加暗恋记录并检测匹配
 * 
 * 支持的匹配类型：
 * - phone: 手机号匹配
 * - email: 邮箱匹配
 * - qq: QQ号匹配
 * - share: 分享链接匹配
 * - tags: 共同标签匹配
 */
exports.main = async (event, context) => {
    const wxContext = cloud.getWXContext()
    const openid = wxContext.OPENID

    const { matchType, targetHash, shareCode, tags, message } = event

    console.log('[crushAdd] 参数:', { matchType, openid })

    try {
        // 根据匹配类型处理
        switch (matchType) {
            case 'phone':
            case 'email':
            case 'qq':
                return await handleContactMatch(openid, matchType, targetHash, message)

            case 'share':
                return await handleShareMatch(openid, shareCode, message)

            case 'tags':
                return await handleTagsMatch(openid, tags)

            default:
                return { code: 'INVALID_TYPE', message: '无效的匹配类型' }
        }

    } catch (error) {
        console.error('[crushAdd] 错误:', error)
        return { code: 'ERROR', message: error.message }
    }
}

/**
 * 处理联系方式匹配（手机号/邮箱/QQ）
 */
async function handleContactMatch(openid, matchType, targetHash, message) {
    const collection = db.collection('crushes')

    // 1. 检查是否已经添加过
    const existing = await collection.where({
        user_openid: openid,
        match_type: matchType,
        target_hash: targetHash
    }).get()

    if (existing.data.length > 0) {
        return { code: 'ALREADY_EXISTS', message: '已添加过该对象' }
    }

    // 2. 获取用户自己的哈希值（需要用户先绑定）
    const userInfo = await db.collection('users').where({
        _openid: openid
    }).get()

    const myHash = userInfo.data[0]?.[`${matchType}_hash`]

    // 3. 添加暗恋记录
    await collection.add({
        data: {
            user_openid: openid,
            user_hash: myHash || '',  // 用户自己的哈希
            match_type: matchType,
            target_hash: targetHash,
            message: message || '',
            status: 'waiting',
            create_time: db.serverDate()
        }
    })

    // 4. 检查是否有双向匹配
    if (myHash) {
        const mutual = await collection.where({
            target_hash: myHash,
            match_type: matchType,
            user_hash: targetHash,
            status: 'waiting'
        }).get()

        if (mutual.data.length > 0) {
            // 双向匹配成功！
            const matchedRecord = mutual.data[0]

            // 更新双方状态
            await collection.where({
                _id: matchedRecord._id
            }).update({
                data: {
                    status: 'matched',
                    matched_openid: openid,
                    match_time: db.serverDate()
                }
            })

            await collection.where({
                user_openid: openid,
                target_hash: targetHash
            }).update({
                data: {
                    status: 'matched',
                    matched_openid: matchedRecord.user_openid,
                    match_time: db.serverDate()
                }
            })

            return {
                code: 'MATCHED',
                message: '匹配成功！',
                data: {
                    matchedMessage: matchedRecord.message
                }
            }
        }
    }

    return { code: 'WAITING', message: '已记录，等待对方' }
}

/**
 * 处理分享链接匹配
 */
async function handleShareMatch(openid, shareCode, message) {
    const collection = db.collection('crushes')

    // 添加分享记录
    await collection.add({
        data: {
            user_openid: openid,
            match_type: 'share',
            share_code: shareCode,
            message: message || '',
            status: 'waiting',
            create_time: db.serverDate()
        }
    })

    return { code: 'WAITING', message: '链接已生成' }
}

/**
 * 处理共同标签匹配
 */
async function handleTagsMatch(openid, tags) {
    const collection = db.collection('crushes')

    // 1. 添加标签记录
    await collection.add({
        data: {
            user_openid: openid,
            match_type: 'tags',
            tags: tags,
            status: 'waiting',
            create_time: db.serverDate()
        }
    })

    // 2. 查找标签重合的记录
    const others = await collection.where({
        match_type: 'tags',
        user_openid: _.neq(openid),
        status: 'waiting'
    }).get()

    // 3. 计算重合度
    for (const other of others.data) {
        const otherTags = other.tags || []
        const overlap = tags.filter(t => otherTags.includes(t))
        const score = overlap.length / Math.max(tags.length, otherTags.length)

        // 重合度 >= 60% 视为匹配
        if (score >= 0.6) {
            // 更新双方状态
            await collection.where({
                _id: other._id
            }).update({
                data: {
                    status: 'matched',
                    matched_openid: openid,
                    match_time: db.serverDate()
                }
            })

            await collection.where({
                user_openid: openid,
                match_type: 'tags'
            }).update({
                data: {
                    status: 'matched',
                    matched_openid: other.user_openid,
                    match_time: db.serverDate()
                }
            })

            return {
                code: 'MATCHED',
                message: '匹配成功！',
                data: {
                    score: score,
                    matchedTags: overlap
                }
            }
        }
    }

    return { code: 'WAITING', message: '已记录，等待有缘人' }
}
