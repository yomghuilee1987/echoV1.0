/**
 * ========================================
 * Echo (回响) - AppRouter 路由封装类
 * ========================================
 * 
 * 【设计目的】
 * 1. 统一管理页面跳转逻辑
 * 2. 预留转场动画钩子函数
 * 3. 支持路由拦截（如登录检查）
 * 4. 禁止直接使用 uni.navigateTo
 * 
 * 【使用规范】
 * ✅ 正确: AppRouter.push('/pages/index/index')
 * ❌ 禁止: uni.navigateTo({ url: '/pages/index/index' })
 * 
 * 【使用方式】
 * import { AppRouter, ROUTES } from '@/common/AppRouter.js'
 * AppRouter.push(ROUTES.INDEX)
 */

/**
 * 路由配置表
 * 定义所有页面路径常量，避免硬编码
 */
export const ROUTES = {
    // 首页
    INDEX: '/pages/index/index',

    // 日记相关
    DIARY_WRITE: '/pages/diary/write',
    DIARY_LIST: '/pages/diary/list',

    // 匹配相关
    MATCH_INPUT: '/pages/match/input',
    MATCH_RESULT: '/pages/match/result',
    MEMORY_LANE: '/pages/match/memory-lane',

    // 个人中心
    PROFILE: '/pages/profile/profile'
}

/**
 * 路由钩子管理器
 * 用于注册和执行路由生命周期钩子
 */
class RouteHooks {
    constructor() {
        // 存储注册的钩子函数
        this.beforeRouteHooks = []
        this.afterRouteHooks = []
    }

    /**
     * 注册路由前置钩子
     * @param {Function} hook - 钩子函数 (from, to) => Promise<boolean>
     *                          返回 false 可阻止跳转
     * 
     * 【转场动画预留点】
     * 可在此注册淡入淡出、翻页动画等效果
     */
    registerBeforeRoute(hook) {
        if (typeof hook === 'function') {
            this.beforeRouteHooks.push(hook)
        }
    }

    /**
     * 注册路由后置钩子
     * @param {Function} hook - 钩子函数 (to) => void
     */
    registerAfterRoute(hook) {
        if (typeof hook === 'function') {
            this.afterRouteHooks.push(hook)
        }
    }

    /**
     * 移除前置钩子
     * @param {Function} hook - 要移除的钩子函数
     */
    removeBeforeRoute(hook) {
        const index = this.beforeRouteHooks.indexOf(hook)
        if (index > -1) {
            this.beforeRouteHooks.splice(index, 1)
        }
    }

    /**
     * 移除后置钩子
     * @param {Function} hook - 要移除的钩子函数
     */
    removeAfterRoute(hook) {
        const index = this.afterRouteHooks.indexOf(hook)
        if (index > -1) {
            this.afterRouteHooks.splice(index, 1)
        }
    }

    /**
     * 执行所有前置钩子
     * @param {string} from - 来源页面
     * @param {string} to - 目标页面
     * @returns {Promise<boolean>} 是否允许继续跳转
     */
    async executeBeforeRoute(from, to) {
        for (const hook of this.beforeRouteHooks) {
            try {
                const result = await hook(from, to)
                // 如果钩子返回 false，阻止跳转
                if (result === false) {
                    console.log('[AppRouter] 跳转被钩子拦截:', from, '->', to)
                    return false
                }
            } catch (error) {
                console.error('[AppRouter] 前置钩子执行错误:', error)
            }
        }
        return true
    }

    /**
     * 执行所有后置钩子
     * @param {string} to - 目标页面
     */
    async executeAfterRoute(to) {
        for (const hook of this.afterRouteHooks) {
            try {
                await hook(to)
            } catch (error) {
                console.error('[AppRouter] 后置钩子执行错误:', error)
            }
        }
    }
}

// 全局钩子管理器实例
const routeHooks = new RouteHooks()

/**
 * AppRouter 类
 * 统一的路由管理类，禁止直接使用 uni.navigateTo
 */
class AppRouterClass {
    constructor() {
        // 当前页面路径缓存
        this.currentRoute = ''
    }

    /**
     * 获取当前页面路径
     * @returns {string} 当前页面路径
     */
    getCurrentRoute() {
        const pages = getCurrentPages()
        if (pages.length > 0) {
            return '/' + pages[pages.length - 1].route
        }
        return ''
    }

    /**
     * 构建带参数的 URL
     * @param {string} url - 基础 URL
     * @param {Object} params - 参数对象
     * @returns {string} 完整 URL
     */
    buildUrl(url, params = {}) {
        const queryString = Object.keys(params)
            .map(key => `${key}=${encodeURIComponent(params[key])}`)
            .join('&')
        return queryString ? `${url}?${queryString}` : url
    }

    /**
     * 普通跳转 - 保留当前页面，跳转到新页面
     * 
     * 【替代 uni.navigateTo】
     * 
     * @param {string} url - 目标页面路径
     * @param {Object} params - 页面参数（可选）
     * @returns {Promise<void>}
     */
    async push(url, params = {}) {
        const from = this.getCurrentRoute()
        const to = url

        // 执行前置钩子（转场动画预留点）
        const canProceed = await routeHooks.executeBeforeRoute(from, to)
        if (!canProceed) {
            return Promise.reject(new Error('Navigation cancelled by beforeRoute hook'))
        }

        const fullUrl = this.buildUrl(url, params)

        return new Promise((resolve, reject) => {
            uni.navigateTo({
                url: fullUrl,
                success: async () => {
                    // 执行后置钩子
                    await routeHooks.executeAfterRoute(to)
                    resolve()
                },
                fail: (err) => {
                    console.error('[AppRouter] push 失败:', err)
                    reject(err)
                }
            })
        })
    }

    /**
     * 重定向 - 关闭当前页面，跳转到新页面
     * 
     * 【替代 uni.redirectTo】
     * 
     * @param {string} url - 目标页面路径
     * @param {Object} params - 页面参数（可选）
     * @returns {Promise<void>}
     */
    async redirect(url, params = {}) {
        const from = this.getCurrentRoute()
        const to = url

        const canProceed = await routeHooks.executeBeforeRoute(from, to)
        if (!canProceed) {
            return Promise.reject(new Error('Navigation cancelled by beforeRoute hook'))
        }

        const fullUrl = this.buildUrl(url, params)

        return new Promise((resolve, reject) => {
            uni.redirectTo({
                url: fullUrl,
                success: async () => {
                    await routeHooks.executeAfterRoute(to)
                    resolve()
                },
                fail: (err) => {
                    console.error('[AppRouter] redirect 失败:', err)
                    reject(err)
                }
            })
        })
    }

    /**
     * 跳转到 TabBar 页面
     * 
     * 【替代 uni.switchTab】
     * 
     * @param {string} url - TabBar 页面路径
     * @returns {Promise<void>}
     */
    async switchTab(url) {
        const from = this.getCurrentRoute()
        const to = url

        const canProceed = await routeHooks.executeBeforeRoute(from, to)
        if (!canProceed) {
            return Promise.reject(new Error('Navigation cancelled by beforeRoute hook'))
        }

        return new Promise((resolve, reject) => {
            uni.switchTab({
                url,
                success: async () => {
                    await routeHooks.executeAfterRoute(to)
                    resolve()
                },
                fail: (err) => {
                    console.error('[AppRouter] switchTab 失败:', err)
                    reject(err)
                }
            })
        })
    }

    /**
     * 返回上一页
     * 
     * 【替代 uni.navigateBack】
     * 
     * @param {number} delta - 返回的页面层数，默认1
     * @returns {Promise<void>}
     */
    async back(delta = 1) {
        const from = this.getCurrentRoute()

        // 计算返回后的目标页面
        const pages = getCurrentPages()
        const targetIndex = Math.max(0, pages.length - 1 - delta)
        const to = pages[targetIndex] ? '/' + pages[targetIndex].route : ''

        const canProceed = await routeHooks.executeBeforeRoute(from, to)
        if (!canProceed) {
            return Promise.reject(new Error('Navigation cancelled by beforeRoute hook'))
        }

        return new Promise((resolve, reject) => {
            uni.navigateBack({
                delta,
                success: async () => {
                    await routeHooks.executeAfterRoute(to)
                    resolve()
                },
                fail: (err) => {
                    console.error('[AppRouter] back 失败:', err)
                    reject(err)
                }
            })
        })
    }

    /**
     * 关闭所有页面，跳转到指定页面
     * 
     * 【替代 uni.reLaunch】
     * 
     * @param {string} url - 目标页面路径
     * @param {Object} params - 页面参数（可选）
     * @returns {Promise<void>}
     */
    async reLaunch(url, params = {}) {
        const from = this.getCurrentRoute()
        const to = url

        const canProceed = await routeHooks.executeBeforeRoute(from, to)
        if (!canProceed) {
            return Promise.reject(new Error('Navigation cancelled by beforeRoute hook'))
        }

        const fullUrl = this.buildUrl(url, params)

        return new Promise((resolve, reject) => {
            uni.reLaunch({
                url: fullUrl,
                success: async () => {
                    await routeHooks.executeAfterRoute(to)
                    resolve()
                },
                fail: (err) => {
                    console.error('[AppRouter] reLaunch 失败:', err)
                    reject(err)
                }
            })
        })
    }

    /**
     * 注册路由前置钩子
     * 
     * 【转场动画接入点】
     * 示例：添加淡入淡出效果
     * AppRouter.beforeRoute(async (from, to) => {
     *   await fadeOut(from)
     *   return true  // 返回 true 允许继续跳转
     * })
     * 
     * @param {Function} hook - 钩子函数
     */
    beforeRoute(hook) {
        routeHooks.registerBeforeRoute(hook)
    }

    /**
     * 注册路由后置钩子
     * 
     * 【转场动画接入点】
     * 示例：页面进入后执行动画
     * AppRouter.afterRoute(async (to) => {
     *   await fadeIn(to)
     * })
     * 
     * @param {Function} hook - 钩子函数
     */
    afterRoute(hook) {
        routeHooks.registerAfterRoute(hook)
    }

    /**
     * 移除前置钩子
     * @param {Function} hook - 要移除的钩子函数
     */
    removeBeforeRoute(hook) {
        routeHooks.removeBeforeRoute(hook)
    }

    /**
     * 移除后置钩子
     * @param {Function} hook - 要移除的钩子函数
     */
    removeAfterRoute(hook) {
        routeHooks.removeAfterRoute(hook)
    }
}

// 导出单例实例
export const AppRouter = new AppRouterClass()

// 默认导出（兼容旧版导入方式）
export default AppRouter
