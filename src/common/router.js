/**
 * ========================================
 * Echo (回响) - 路由封装模块
 * ========================================
 * 
 * 【设计目的】
 * 1. 统一管理页面跳转逻辑
 * 2. 预留转场动画钩子函数
 * 3. 支持路由拦截（如登录检查）
 * 
 * 【使用方式】
 * import router from '@/common/router.js'
 * router.push('/pages/diary/write')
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
 * 转场动画钩子 - 页面离开前
 * @param {string} from - 来源页面路径
 * @param {string} to - 目标页面路径
 * @returns {Promise<void>}
 * 
 * 【预留接口】后期可在此添加页面离开动画
 */
const beforeLeave = async (from, to) => {
  // TODO: 实现页面离开动画
  // 例如：淡出效果、滑出效果等
  console.log(`[Router] 准备离开: ${from} -> ${to}`)
}

/**
 * 转场动画钩子 - 页面进入后
 * @param {string} to - 目标页面路径
 * @returns {Promise<void>}
 * 
 * 【预留接口】后期可在此添加页面进入动画
 */
const afterEnter = async (to) => {
  // TODO: 实现页面进入动画
  // 例如：淡入效果、滑入效果等
  console.log(`[Router] 已进入: ${to}`)
}

/**
 * 路由守卫 - 检查是否允许跳转
 * @param {string} to - 目标页面路径
 * @returns {boolean} 是否允许跳转
 * 
 * 【预留接口】后期可添加登录检查、权限验证等
 */
const canNavigate = (to) => {
  // TODO: 实现路由拦截逻辑
  // 例如：检查用户是否登录
  return true
}

/**
 * 路由封装对象
 * 提供统一的页面跳转接口
 */
const router = {

  /**
   * 普通跳转 - 保留当前页面，跳转到新页面
   * @param {string} url - 目标页面路径
   * @param {Object} params - 页面参数（可选）
   * @returns {Promise<void>}
   */
  async push(url, params = {}) {
    // 检查路由守卫
    if (!canNavigate(url)) {
      console.warn('[Router] 跳转被拦截:', url)
      return
    }

    // 获取当前页面路径
    const pages = getCurrentPages()
    const currentPage = pages.length > 0 ? '/' + pages[pages.length - 1].route : ''

    // 执行离开动画钩子
    await beforeLeave(currentPage, url)

    // 构建带参数的URL
    const queryString = Object.keys(params)
      .map(key => `${key}=${encodeURIComponent(params[key])}`)
      .join('&')
    const fullUrl = queryString ? `${url}?${queryString}` : url

    // 执行跳转
    return new Promise((resolve, reject) => {
      uni.navigateTo({
        url: fullUrl,
        success: async () => {
          // 执行进入动画钩子
          await afterEnter(url)
          resolve()
        },
        fail: (err) => {
          console.error('[Router] 跳转失败:', err)
          reject(err)
        }
      })
    })
  },

  /**
   * 重定向 - 关闭当前页面，跳转到新页面
   * @param {string} url - 目标页面路径
   * @param {Object} params - 页面参数（可选）
   * @returns {Promise<void>}
   */
  async redirect(url, params = {}) {
    if (!canNavigate(url)) {
      console.warn('[Router] 重定向被拦截:', url)
      return
    }

    const queryString = Object.keys(params)
      .map(key => `${key}=${encodeURIComponent(params[key])}`)
      .join('&')
    const fullUrl = queryString ? `${url}?${queryString}` : url

    return new Promise((resolve, reject) => {
      uni.redirectTo({
        url: fullUrl,
        success: () => resolve(),
        fail: (err) => {
          console.error('[Router] 重定向失败:', err)
          reject(err)
        }
      })
    })
  },

  /**
   * 跳转到 TabBar 页面
   * @param {string} url - TabBar 页面路径
   * @returns {Promise<void>}
   */
  async switchTab(url) {
    return new Promise((resolve, reject) => {
      uni.switchTab({
        url,
        success: () => resolve(),
        fail: (err) => {
          console.error('[Router] switchTab失败:', err)
          reject(err)
        }
      })
    })
  },

  /**
   * 返回上一页
   * @param {number} delta - 返回的页面层数，默认1
   * @returns {Promise<void>}
   */
  async back(delta = 1) {
    return new Promise((resolve, reject) => {
      uni.navigateBack({
        delta,
        success: () => resolve(),
        fail: (err) => {
          console.error('[Router] 返回失败:', err)
          reject(err)
        }
      })
    })
  },

  /**
   * 关闭所有页面，跳转到指定页面
   * @param {string} url - 目标页面路径
   * @returns {Promise<void>}
   */
  async reLaunch(url) {
    return new Promise((resolve, reject) => {
      uni.reLaunch({
        url,
        success: () => resolve(),
        fail: (err) => {
          console.error('[Router] reLaunch失败:', err)
          reject(err)
        }
      })
    })
  }
}

// 导出路由对象和路由常量
export default router
