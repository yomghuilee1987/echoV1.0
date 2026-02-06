/**
 * ========================================
 * 云函数: getPartnerDiaries
 * ========================================
 * 
 * 【功能说明】
 * 获取匹配成功后，对方在匹配前发布的所有日记
 * 即"在遇到你之前/在等待你时"的心路历程
 * 
 * 【安全校验】
 * 1. 验证调用者身份
 * 2. 验证调用者是否处于匹配状态 (status === 2)
 * 3. 验证请求的对方是否确实是其匹配伙伴
 * 4. 仅返回 create_time < match_time 的日记
 * 
 * 【数据权限】
 * 严格防止非法读取他人日记
 */

const cloud = require('wx-server-sdk')

cloud.init({
    env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

/**
 * 云函数入口
 * @param {Object} event - 调用参数
 * @param {Object} context - 云函数上下文
 * @returns {Object} 对方的日记列表
 */
exports.main = async (event, context) => {
    // 获取调用者 OpenID
    const wxContext = cloud.getWXContext()
    const openid = wxContext.OPENID

    console.log('[getPartnerDiaries] 调用者:', openid)

    try {
        // ========================================
        // 步骤1: 获取当前用户信息
        // ========================================
        const currentUserRes = await db.collection('users').doc(openid).get()

        // 检查用户是否存在
        if (!currentUserRes.data) {
            return {
                success: false,
                code: 'USER_NOT_FOUND',
                message: '用户不存在'
            }
        }

        const currentUser = currentUserRes.data

        // ========================================
        // 步骤2: 校验匹配状态
        // ========================================

        // 检查用户是否处于匹配成功状态
        if (currentUser.status !== 2) {
            return {
                success: false,
                code: 'NOT_MATCHED',
                message: '您尚未匹配成功，无法查看对方日记'
            }
        }

        // 检查是否有匹配伙伴
        const partnerId = currentUser.partner_id
        if (!partnerId) {
            return {
                success: false,
                code: 'NO_PARTNER',
                message: '匹配数据异常，请联系客服'
            }
        }

        // 获取匹配时间
        const matchTime = currentUser.match_time
        if (!matchTime) {
            return {
                success: false,
                code: 'NO_MATCH_TIME',
                message: '匹配时间数据异常'
            }
        }

        console.log('[getPartnerDiaries] 匹配伙伴:', partnerId)
        console.log('[getPartnerDiaries] 匹配时间:', matchTime)

        // ========================================
        // 步骤3: 验证对方也处于匹配状态（双向验证）
        // ========================================
        const partnerRes = await db.collection('users').doc(partnerId).get()

        if (!partnerRes.data) {
            return {
                success: false,
                code: 'PARTNER_NOT_FOUND',
                message: '对方用户不存在'
            }
        }

        const partner = partnerRes.data

        // 验证对方的匹配伙伴是否是当前用户
        if (partner.status !== 2 || partner.partner_id !== openid) {
            return {
                success: false,
                code: 'MATCH_MISMATCH',
                message: '匹配状态异常，权限验证失败'
            }
        }

        // ========================================
        // 步骤4: 获取对方在匹配前的日记
        // ========================================
        // 查询条件:
        // - creator_id === partnerId (对方的日记)
        // - create_time < matchTime (匹配前发布的)

        const diariesRes = await db.collection('diaries')
            .where({
                _openid: partnerId,  // 云开发中 creator_id 可能存储为 _openid
                create_time: _.lt(new Date(matchTime))  // 匹配时间之前的日记
            })
            .orderBy('create_time', 'asc')  // 按时间升序，展示时光历程
            .limit(100)  // 限制数量
            .get()

        // 如果上面的查询没有结果，尝试使用 creator_id 字段
        let diaries = diariesRes.data

        if (diaries.length === 0) {
            // 尝试使用 creator_id 字段查询
            const diariesRes2 = await db.collection('diaries')
                .where({
                    creator_id: partnerId,
                    create_time: _.lt(new Date(matchTime))
                })
                .orderBy('create_time', 'asc')
                .limit(100)
                .get()

            diaries = diariesRes2.data
        }

        console.log('[getPartnerDiaries] 找到日记数量:', diaries.length)

        // ========================================
        // 步骤5: 处理并返回数据
        // ========================================
        // 对敏感信息进行过滤（如位置详情等）
        const safeDiaries = diaries.map(diary => ({
            _id: diary._id,
            content: diary.content,
            mood: diary.mood,
            images: diary.images || [],
            create_time: diary.create_time,
            // 位置信息只返回名称，不返回精确坐标
            location_name: diary.location?.name || null
        }))

        return {
            success: true,
            code: 'SUCCESS',
            message: '获取成功',
            data: {
                partner_id: partnerId,
                match_time: matchTime,
                diaries: safeDiaries,
                total: safeDiaries.length
            }
        }

    } catch (error) {
        console.error('[getPartnerDiaries] 执行错误:', error)

        return {
            success: false,
            code: 'INTERNAL_ERROR',
            message: '服务器内部错误',
            error: error.message
        }
    }
}
