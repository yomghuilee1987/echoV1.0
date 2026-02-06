<!--
  ========================================
  首页 - Echo (回响)
  ========================================
  
  【页面功能】
  1. 心情胶囊 - 快速记录当日心情
  2. 7天心情可视化
  3. 日记发布入口
  
  【设计理念】
  采用"骨架+插槽"模式，逻辑层与视图层分离
-->

<template>
  <!-- 页面容器 - 单屏布局 -->
  <view class="page-index">
    <!-- 7天心情图表 -->
    <mood-chart 
      ref="moodChart"
      :days="7"
      @day-tap="onDayTap"
    />
    
    <!-- 日记发布器（已整合心情选择） -->
    <diary-editor 
      @diary-published="onDiaryPublished"
    />
  </view>
</template>

<script>
/**
 * 首页逻辑层
 * 
 * 【组件依赖】
 * - MoodTracker: 心情胶囊
 * - MoodChart: 心情图表
 * - DiaryEditor: 日记发布器
 */

// 导入 AppRouter 路由封装类（禁止直接使用 uni.navigateTo）
import { AppRouter, ROUTES } from '@/common/AppRouter.js'

export default {
  /**
   * 页面初始化
   * 在页面加载时执行云开发初始化
   */
  onLoad() {
    // 初始化云开发环境
    this.initCloud()
  },
  
  methods: {
    /**
     * 初始化云开发
     */
    initCloud() {
      if (!wx.cloud) {
        console.error('[Index] 请使用 2.2.3 或以上的基础库以使用云能力')
        return
      }
      
      wx.cloud.init({
        // 使用当前环境
        traceUser: true  // 记录用户访问
      })
      
      console.log('[Index] 云开发初始化成功')
    },
    
    /**
     * 心情记录成功回调
     * @param {Object} data - 包含 mood, recordId, timestamp
     */
    onMoodRecorded(data) {
      console.log('[Index] 心情已记录:', data)
      
      // 刷新心情图表
      if (this.$refs.moodChart) {
        this.$refs.moodChart.refresh()
      }
    },
    
    /**
     * 点击某天心情的回调
     * @param {Object} dayData - 当天的心情数据
     */
    onDayTap(dayData) {
      console.log('[Index] 点击日期:', dayData)
      
      // TODO: 可以跳转到当天的日记详情页
      // AppRouter.push(ROUTES.DIARY_LIST, { date: dayData.date })
    },
    
    /**
     * 日记发布成功回调
     * @param {Object} diary - 发布的日记数据
     */
    onDiaryPublished(diary) {
      console.log('[Index] 日记已发布:', diary)
      
      // 刷新心情图表（因为日记也包含心情）
      if (this.$refs.moodChart) {
        this.$refs.moodChart.refresh()
      }
    }
  }
}
</script>

<style lang="scss" scoped>
/**
 * 首页样式 - 单屏布局
 */

/* 核心布局 */
.page-index {
  min-height: 100vh;
  padding: $spacing-sm $spacing-standard;
  padding-top: 20rpx;
  background-color: $color-bg-page;
  display: flex;
  flex-direction: column;
}
</style>

