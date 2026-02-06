// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()

/**
 * crushMatch - 处理分享链接的匹配确认
 */
exports.main = async (event, context) => {
    const wxContext = cloud.getWXContext()
    const openid = wxContext.OPENID

    const { matchType, shareCode, action } = event

    console.log('[crushMatch] 参数:', { matchType, shareCode, action, openid })

    try {
        if (matchType === 'share' && action === 'confess') {
            // 查找分享记录
            const shareRecord = await db.collection('crushes').where({
                share_code: shareCode,
                match_type: 'share',
                status: 'waiting'
            }).get()

            if (shareRecord.data.length === 0) {
                return { code: 'NOT_FOUND', message: '链接已失效' }
            }

            const record = shareRecord.data[0]

            // 不能自己匹配自己
            if (record.user_openid === openid) {
                return { code: 'SELF_MATCH', message: '不能匹配自己' }
            }

            // 更新为匹配成功
            await db.collection('crushes').where({
                _id: record._id
            }).update({
                data: {
                    status: 'matched',
                    matched_openid: openid,
                    match_time: db.serverDate()
                }
            })

            return {
                code: 'MATCHED',
                message: '匹配成功！',
                data: {
                    message: record.message
                }
            }
        }

        return { code: 'INVALID_ACTION', message: '无效操作' }

    } catch (error) {
        console.error('[crushMatch] 错误:', error)
        return { code: 'ERROR', message: error.message }
    }
}
