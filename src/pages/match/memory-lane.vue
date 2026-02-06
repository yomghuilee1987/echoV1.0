<!--
  ========================================
  时光长廊页面 - Memory Lane
  ========================================
  
  【功能说明】
  匹配成功后的专属展示页面
  展示对方在匹配前发布的所有日记
  即"在遇到你之前/在等待你时"的心路历程
  
  【触发条件】
  user.status === 2 (匹配成功状态)
  
  【UI设计】
  时间轴形式展示，使用 MemoryCard 组件渲染每条日记
-->

<template>
  <view class="page-memory-lane">
    <!-- 页面头部 -->
    <view class="memory-header">
      <view class="memory-header__bg"></view>
      <view class="memory-header__content">
        <text class="memory-header__title">时光长廊</text>
        <text class="memory-header__subtitle">TA 在等待你时的心路历程</text>
      </view>
    </view>
    
    <!-- 匹配信息卡片 -->
    <view class="match-info">
      <view class="match-info__icon">💕</view>
      <view class="match-info__text">
        <text class="match-info__label">匹配成功</text>
        <text class="match-info__time">{{ formatMatchTime }}</text>
      </view>
    </view>
    
    <!-- 加载状态 -->
    <view v-if="loading" class="loading-state">
      <view class="loading-spinner"></view>
      <text class="loading-text">正在解锁 TA 的记忆...</text>
    </view>
    
    <!-- 无权限状态 -->
    <view v-else-if="!hasPermission" class="no-permission">
      <text class="no-permission__icon">🔒</text>
      <text class="no-permission__text">{{ errorMessage }}</text>
      <view class="no-permission__btn" @tap="goBack">
        <text>返回</text>
      </view>
    </view>
    
    <!-- 空状态 -->
    <view v-else-if="diaries.length === 0" class="empty-state">
      <text class="empty-icon">📭</text>
      <text class="empty-text">TA 还没有留下心情记录</text>
      <text class="empty-hint">也许 TA 一直在默默等待你</text>
    </view>
    
    <!-- 时间轴内容 -->
    <view v-else class="timeline">
      <!-- 时间轴线 -->
      <view class="timeline__line"></view>
      
      <!-- 时间轴起点标记 -->
      <view class="timeline__start">
        <view class="timeline__start-dot"></view>
        <text class="timeline__start-text">故事的开始</text>
      </view>
      
      <!-- 日记列表 -->
      <view 
        v-for="(diary, index) in diaries" 
        :key="diary._id"
        class="timeline__item"
        :style="{ animationDelay: `${index * 100}ms` }"
      >
        <!-- 使用 MemoryCard 组件渲染每条日记 -->
        <memory-card 
          :diary="diary"
          :show-time="true"
          :theme="cardTheme"
          :animated="true"
        >
          <!-- 
            预留插槽：后期可添加互动功能
            例如：点赞、评论、收藏等
          -->
          <template #footer>
            <view v-if="showInteraction" class="card-footer">
              <view class="card-footer__action">
                <text>❤️</text>
              </view>
            </view>
          </template>
        </memory-card>
      </view>
      
      <!-- 时间轴终点标记 -->
      <view class="timeline__end">
        <view class="timeline__end-dot"></view>
        <text class="timeline__end-text">直到遇见你</text>
        <text class="timeline__end-date">{{ formatMatchTime }}</text>
      </view>
    </view>
    
    <!-- 底部留白 -->
    <view class="bottom-spacer"></view>
  </view>
</template>

<script>
/**
 * 时光长廊页面逻辑
 */
// 导入 AppRouter 路由封装类（禁止直接使用 uni.navigateTo）
import { AppRouter, ROUTES } from '@/common/AppRouter.js'

export default {
  data() {
    return {
      // 加载状态
      loading: true,
      
      // 权限状态
      hasPermission: true,
      errorMessage: '',
      
      // 匹配时间
      matchTime: null,
      
      // 对方的日记列表
      diaries: [],
      
      // 卡片主题
      // 可选值: 'default' | 'paper' | 'romantic'
      cardTheme: 'default',
      
      // 是否显示互动区域（预留）
      showInteraction: false
    }
  },
  
  computed: {
    /**
     * 格式化的匹配时间
     */
    formatMatchTime() {
      if (!this.matchTime) return ''
      
      const date = new Date(this.matchTime)
      const year = date.getFullYear()
      const month = date.getMonth() + 1
      const day = date.getDate()
      const hour = String(date.getHours()).padStart(2, '0')
      const minute = String(date.getMinutes()).padStart(2, '0')
      
      return `${year}年${month}月${day}日 ${hour}:${minute}`
    }
  },
  
  onLoad() {
    // 加载对方的日记数据
    this.loadPartnerDiaries()
  },
  
  methods: {
    /**
     * 加载对方的日记
     * 调用云函数获取数据
     */
    async loadPartnerDiaries() {
      this.loading = true
      
      try {
        // 调用云函数
        const result = await wx.cloud.callFunction({
          name: 'getPartnerDiaries',
          data: {}
        })
        
        console.log('[MemoryLane] 云函数返回:', result)
        
        const { success, code, message, data } = result.result
        
        if (success) {
          // 获取成功
          this.matchTime = data.match_time
          this.diaries = data.diaries || []
          this.hasPermission = true
          
          console.log('[MemoryLane] 加载日记数量:', this.diaries.length)
          
        } else {
          // 获取失败（无权限等情况）
          this.hasPermission = false
          this.errorMessage = message || '无法获取数据'
          
          console.warn('[MemoryLane] 权限校验失败:', code, message)
        }
        
      } catch (error) {
        console.error('[MemoryLane] 加载失败:', error)
        
        this.hasPermission = false
        this.errorMessage = '网络错误，请稍后重试'
        
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 返回上一页
     */
    goBack() {
      AppRouter.back()
    },
    
    /**
     * 切换卡片主题
     * @param {string} theme - 主题名称
     */
    changeTheme(theme) {
      this.cardTheme = theme
    }
  }
}
</script>

<style lang="scss" scoped>
/**
 * 时光长廊页面样式
 */

.page-memory-lane {
  min-height: 100vh;
  background-color: $echo-bg-page;
}

// ===== 页面头部 =====
.memory-header {
  position: relative;
  height: 300rpx;
  overflow: hidden;
  
  &__bg {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(135deg, $echo-primary 0%, $echo-secondary 100%);
  }
  
  &__content {
    position: relative;
    z-index: 1;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding-top: 60rpx;  // 状态栏高度
  }
  
  &__title {
    font-size: $echo-font-xxl;
    font-weight: 700;
    color: $echo-text-inverse;
    margin-bottom: $echo-spacing-xs;
  }
  
  &__subtitle {
    font-size: $echo-font-md;
    color: rgba(255, 255, 255, 0.8);
  }
}

// ===== 匹配信息卡片 =====
.match-info {
  display: flex;
  align-items: center;
  margin: -40rpx $echo-spacing-md $echo-spacing-lg;
  padding: $echo-spacing-md $echo-spacing-lg;
  background-color: $echo-bg-card;
  border-radius: $echo-radius-lg;
  box-shadow: $echo-shadow-md;
  position: relative;
  z-index: 2;
  
  &__icon {
    font-size: 60rpx;
    margin-right: $echo-spacing-md;
  }
  
  &__text {
    flex: 1;
  }
  
  &__label {
    display: block;
    font-size: $echo-font-lg;
    font-weight: 600;
    color: $echo-primary;
  }
  
  &__time {
    font-size: $echo-font-sm;
    color: $echo-text-secondary;
  }
}

// ===== 加载状态 =====
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: $echo-spacing-xl * 2;
}

.loading-spinner {
  width: 60rpx;
  height: 60rpx;
  border: 4rpx solid $echo-border-light;
  border-top-color: $echo-primary;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.loading-text {
  margin-top: $echo-spacing-md;
  font-size: $echo-font-md;
  color: $echo-text-secondary;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

// ===== 无权限状态 =====
.no-permission {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: $echo-spacing-xl * 2;
  
  &__icon {
    font-size: 100rpx;
    margin-bottom: $echo-spacing-lg;
  }
  
  &__text {
    font-size: $echo-font-md;
    color: $echo-text-secondary;
    text-align: center;
    margin-bottom: $echo-spacing-lg;
  }
  
  &__btn {
    padding: $echo-spacing-sm $echo-spacing-xl;
    background-color: $echo-primary;
    border-radius: $echo-radius-round;
    color: $echo-text-inverse;
  }
}

// ===== 空状态 =====
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: $echo-spacing-xl * 2;
}

.empty-icon {
  font-size: 100rpx;
  margin-bottom: $echo-spacing-lg;
}

.empty-text {
  font-size: $echo-font-lg;
  color: $echo-text-primary;
  margin-bottom: $echo-spacing-xs;
}

.empty-hint {
  font-size: $echo-font-sm;
  color: $echo-text-secondary;
}

// ===== 时间轴 =====
.timeline {
  position: relative;
  padding: $echo-spacing-lg $echo-spacing-md;
  padding-left: $echo-spacing-xl + 20rpx;  // 为时间轴线留空间
  
  // 时间轴线
  &__line {
    position: absolute;
    left: $echo-spacing-md + 8rpx;
    top: 0;
    bottom: 0;
    width: 4rpx;
    background: linear-gradient(
      180deg,
      $echo-primary 0%,
      $echo-secondary 50%,
      $echo-success 100%
    );
  }
  
  // 起点标记
  &__start {
    display: flex;
    align-items: center;
    margin-bottom: $echo-spacing-lg;
    margin-left: -24rpx;
  }
  
  &__start-dot {
    width: 24rpx;
    height: 24rpx;
    background-color: $echo-primary;
    border-radius: 50%;
    margin-right: $echo-spacing-sm;
    box-shadow: 0 0 0 8rpx rgba(var(--accent-color-rgb), 0.2);
  }
  
  &__start-text {
    font-size: $echo-font-sm;
    color: $echo-text-secondary;
    font-style: italic;
  }
  
  // 时间轴项
  &__item {
    position: relative;
    animation: fadeInUp $echo-duration-normal ease-out;
    animation-fill-mode: both;
  }
  
  // 终点标记
  &__end {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    margin-left: -24rpx;
    margin-top: $echo-spacing-lg;
  }
  
  &__end-dot {
    width: 32rpx;
    height: 32rpx;
    background: linear-gradient(135deg, $echo-success, $echo-primary);
    border-radius: 50%;
    margin-bottom: $echo-spacing-sm;
    box-shadow: 0 0 0 8rpx rgba(var(--success-color-rgb), 0.2);
  }
  
  &__end-text {
    font-size: $echo-font-lg;
    font-weight: 600;
    color: $echo-success;
    margin-left: $echo-spacing-xl;
  }
  
  &__end-date {
    font-size: $echo-font-sm;
    color: $echo-text-secondary;
    margin-left: $echo-spacing-xl;
  }
}

// 卡片底部互动区（预留）
.card-footer {
  display: flex;
  justify-content: flex-end;
  padding-top: $echo-spacing-sm;
  margin-top: $echo-spacing-sm;
  border-top: 1rpx solid $echo-divider;
  
  &__action {
    padding: $echo-spacing-xs $echo-spacing-sm;
  }
}

// 入场动画
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(40rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

// 底部留白
.bottom-spacer {
  height: 100rpx;
}
</style>
