/**
 * ========================================
 * 云函数: checkMatch
 * ========================================
 * 
 * 【功能说明】
 * 处理暗恋匹配的核心逻辑
 * 
 * 【安全规则】
 * 1. 前端必须先进行 MD5 加密
 * 2. 严禁明文传输手机号
 * 3. 云函数只接收和处理哈希值
 * 
 * 【匹配逻辑】
 * 1. 用户A输入B的手机号哈希 -> 存为 A.target_hash
 * 2. 检查是否存在用户B: B.mobile_hash === A.target_hash && B.target_hash === A.mobile_hash
 * 3. 若匹配成功 -> 双方 status=2, 互写 partner_id
 * 4. 若未匹配 -> A.status=1 (等待中)
 */

// 引入云开发 SDK
const cloud = require('wx-server-sdk')

// 初始化云开发环境
cloud.init({
    env: cloud.DYNAMIC_CURRENT_ENV  // 使用当前云环境
})

// 获取数据库引用
const db = cloud.database()

// 获取命令对象（用于原子操作）
const _ = db.command

/**
 * 云函数入口
 * @param {Object} event - 调用参数
 * @param {string} event.targetHash - 暗恋对象手机号的 MD5 哈希值（前端加密后传入）
 * @param {Object} context - 云函数上下文
 * @returns {Object} 匹配结果
 */
exports.main = async (event, context) => {
    // 获取调用者的 OpenID（微信自动注入）
    const wxContext = cloud.getWXContext()
    const openid = wxContext.OPENID

    // 参数校验
    const { targetHash } = event

    if (!targetHash) {
        return {
            success: false,
            code: 'INVALID_PARAMS',
            message: '缺少必要参数: targetHash'
        }
    }

    // 校验哈希格式（MD5 应为 32 位十六进制字符串）
    if (!/^[a-fA-F0-9]{32}$/.test(targetHash)) {
        return {
            success: false,
            code: 'INVALID_HASH_FORMAT',
            message: '无效的哈希格式，请确保前端已正确进行 MD5 加密'
        }
    }

    try {
        // ========================================
        // 步骤1: 获取当前用户信息
        // ========================================
        const currentUserRes = await db.collection('users').doc(openid).get()

        // 检查用户是否已注册（已绑定自己的手机号）
        if (!currentUserRes.data || !currentUserRes.data.mobile_hash) {
            return {
                success: false,
                code: 'USER_NOT_REGISTERED',
                message: '请先绑定您的手机号'
            }
        }

        const currentUser = currentUserRes.data
        const myMobileHash = currentUser.mobile_hash  // 当前用户自己的手机号哈希

        // ========================================
        // 步骤2: 更新当前用户的 target_hash
        // ========================================
        await db.collection('users').doc(openid).update({
            data: {
                target_hash: targetHash,  // 存储暗恋对象的手机号哈希
                status: 1                  // 暂时设为等待中状态
            }
        })

        console.log(`[checkMatch] 用户 ${openid} 更新 target_hash: ${targetHash}`)

        // ========================================
        // 步骤3: 检查是否存在匹配的用户
        // ========================================
        // 查找条件: 
        // - 对方的 mobile_hash === 我输入的 target_hash（我暗恋的是TA）
        // - 对方的 target_hash === 我的 mobile_hash（TA也暗恋我）

        const matchRes = await db.collection('users').where({
            mobile_hash: targetHash,       // 对方的手机号哈希 = 我暗恋的对象
            target_hash: myMobileHash      // 对方暗恋的对象 = 我
        }).get()

        // ========================================
        // 步骤4: 处理匹配结果
        // ========================================

        if (matchRes.data && matchRes.data.length > 0) {
            // ✅ 匹配成功！双向暗恋确认
            const partner = matchRes.data[0]
            const partnerId = partner._id
            const matchTime = new Date()

            console.log(`[checkMatch] 💕 匹配成功! 用户 ${openid} <-> ${partnerId}`)

            // 使用事务确保双方数据一致性更新
            const transaction = await db.startTransaction()

            try {
                // 更新当前用户状态
                await transaction.collection('users').doc(openid).update({
                    data: {
                        status: 2,                // 状态改为匹配成功
                        match_time: matchTime,    // 记录匹配时间
                        partner_id: partnerId     // 记录对方 OpenID
                    }
                })

                // 更新对方用户状态
                await transaction.collection('users').doc(partnerId).update({
                    data: {
                        status: 2,                // 状态改为匹配成功
                        match_time: matchTime,    // 记录匹配时间
                        partner_id: openid        // 记录当前用户 OpenID
                    }
                })

                // 提交事务
                await transaction.commit()

                return {
                    success: true,
                    code: 'MATCHED',
                    message: '恭喜！你们互相暗恋对方！',
                    data: {
                        matched: true,
                        matchTime: matchTime,
                        // 注意：出于隐私保护，不返回对方的具体信息
                        // 后续可通过单独接口获取对方的公开信息
                    }
                }

            } catch (transactionError) {
                // 事务失败，回滚
                await transaction.rollback()
                console.error('[checkMatch] 事务执行失败:', transactionError)

                return {
                    success: false,
                    code: 'TRANSACTION_FAILED',
                    message: '匹配更新失败，请重试'
                }
            }

        } else {
            // ❌ 暂未匹配，继续等待
            console.log(`[checkMatch] 用户 ${openid} 暂未匹配，进入等待状态`)

            return {
                success: true,
                code: 'WAITING',
                message: '已记录您的心意，等待缘分的回应...',
                data: {
                    matched: false,
                    status: 1  // 等待中
                }
            }
        }

    } catch (error) {
        // 捕获并记录错误
        console.error('[checkMatch] 执行错误:', error)

        return {
            success: false,
            code: 'INTERNAL_ERROR',
            message: '服务器内部错误',
            error: error.message
        }
    }
}
