// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()

/**
 * 初始化数据库集合
 */
exports.main = async (event, context) => {
    const collections = ['diaries', 'users', 'crushes']

    try {
        for (const name of collections) {
            try {
                await db.createCollection(name)
                console.log(`集合 ${name} 创建成功`)
            } catch (e) {
                // 如果集合已存在，忽略错误
                if (e.errMsg.includes('Collection already exists')) {
                    console.log(`集合 ${name} 已存在`)
                } else {
                    console.error(`创建集合 ${name} 失败:`, e)
                }
            }
        }

        return {
            success: true,
            message: '数据库初始化完成'
        }

    } catch (e) {
        return {
            success: false,
            message: e.message
        }
    }
}
