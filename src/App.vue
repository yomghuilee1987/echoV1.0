<!--
  ========================================
  App.vue - 应用入口
  ========================================
  
  【功能说明】
  1. 全局样式初始化
  2. 云开发环境初始化
  3. 应用生命周期管理
-->

<script>
/**
 * 应用入口逻辑
 */
export default {
  /**
   * 应用启动时执行
   * 初始化云开发环境
   */
  onLaunch() {
    console.log('[App] 应用启动')
    
    // 初始化云开发
    this.initCloudBase()
  },
  
  /**
   * 应用显示时执行（从后台切换到前台）
   */
  onShow() {
    console.log('[App] 应用显示')
  },
  
  /**
   * 应用隐藏时执行（从前台切换到后台）
   */
  onHide() {
    console.log('[App] 应用隐藏')
  },
  
  methods: {
    /**
     * 初始化微信云开发环境
     * 
     * 【重要】需要在微信开发者工具中开通云开发
     * 并在 project.config.json 中配置 cloudfunctionRoot
     */
    initCloudBase() {
      // 检查是否支持云开发
      if (!wx.cloud) {
        console.error('[App] 请使用 2.2.3 或以上的基础库以使用云能力')
        return
      }
      
      // 初始化云开发
      wx.cloud.init({
        // env 参数说明：
        //   - 可传入环境ID（如 'echo-xxx'）
        //   - 或使用默认环境 { database: 'default' }
        // 建议在 manifest.json 中配置，此处使用默认环境
        traceUser: true  // 将访问用户信息写入用户管理中
      })
      
      console.log('[App] 云开发初始化成功')
    }
  }
}
</script>

<style lang="scss">
/**
 * 全局样式
 * 
 * 【注意】
 * 1. 此处定义的样式将应用于所有页面
 * 2. 使用 SCSS 变量，禁止硬编码
 * 3. 仅放置通用样式，组件样式请放在各组件 scoped 中
 */

/* 重置默认样式 */
page {
  /* Echo App Theme Variables - CSS Custom Properties */
  --bg-color: #0F172A;        /* 深夜蓝底色 */
  --bg-color-rgb: 15, 23, 42;
  
  --card-bg: rgba(255, 255, 255, 0.08); /* 毛玻璃背景 */
  
  --text-main: #E2E8F0;       /* 主文字 */
  
  --text-sub: #94A3B8;        /* 次要文字 */
  
  --accent-color: #7C4DFF;    /* 核心交互紫 */
  --accent-color-rgb: 124, 77, 255;
  
  --highlight: #FFD700;       /* 金色点缀 */
  --highlight-rgb: 255, 215, 0;

  --glass-border: 1px solid rgba(255, 255, 255, 0.1); /* 玻璃描边 */
  
  --success-color: #4ECDC4;
  --success-color-rgb: 78, 205, 196;

  // 页面背景色
  background-color: var(--bg-color);
  // 默认字体
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  // 默认字号
  font-size: $echo-font-md;
  // 默认文字颜色
  color: var(--text-main);
  // 行高
  line-height: 1.5;
}

/* 全局盒模型 */
view, text, image {
  box-sizing: border-box;
}

/* 清除浮动 */
.clearfix::after {
  content: '';
  display: table;
  clear: both;
}

/* 文字截断 */
.text-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 多行文字截断 */
.text-ellipsis-2 {
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

/* Flex 布局辅助类 */
.flex {
  display: flex;
}

.flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

.flex-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.flex-column {
  display: flex;
  flex-direction: column;
}

/* 安全区域适配（iPhone X 等） */
.safe-area-bottom {
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}
</style>
