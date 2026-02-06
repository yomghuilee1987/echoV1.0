<!--
  ========================================
  分享落地页 - 接收告白链接
  ========================================
-->

<template>
  <view class="page-landing">
    <!-- 加载状态 -->
    <view v-if="loading" class="loading-state">
      <text class="loading-icon">💕</text>
      <text class="loading-text">正在揭晓秘密...</text>
    </view>
    
    <!-- 内容区 -->
    <view v-else class="landing-content">
      <view class="landing-icon">💌</view>
      <text class="landing-title">有人偷偷喜欢你</text>
      <text class="landing-subtitle">Ta 正在等待你的回响</text>
      
      <!-- 匿名提示 -->
      <view class="anonymous-card">
        <text class="anonymous-icon">🎭</text>
        <text class="anonymous-text">在你表白之前，Ta 的身份将保持神秘</text>
      </view>
      
      <!-- 操作按钮 -->
      <view class="action-buttons">
        <view class="action-btn action-btn--primary" @tap="confess">
          <text>💕 我也喜欢 Ta</text>
        </view>
        <view class="action-btn action-btn--secondary" @tap="skipForNow">
          <text>先看看再说</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      loading: true,
      shareCode: ''
    }
  },
  
  onLoad(options) {
    this.shareCode = options.code || ''
    
    // 模拟加载
    setTimeout(() => {
      this.loading = false
    }, 1500)
  },
  
  methods: {
    /**
     * 表白
     */
    async confess() {
      try {
        uni.showLoading({ title: '匹配中...' })
        
        const result = await wx.cloud.callFunction({
          name: 'crushMatch',
          data: {
            matchType: 'share',
            shareCode: this.shareCode,
            action: 'confess'
          }
        })
        
        uni.hideLoading()
        
        const { code } = result.result || {}
        
        if (code === 'MATCHED') {
          uni.showModal({
            title: '💕 匹配成功！',
            content: '你们双向奔赴了！',
            showCancel: false,
            success: () => {
              uni.navigateTo({ url: '/pages/match/success' })
            }
          })
        } else {
          uni.showToast({
            title: '已记录你的心意~',
            icon: 'none'
          })
        }
        
      } catch (error) {
        uni.hideLoading()
        console.error('[Landing] 错误:', error)
        uni.showToast({ title: '网络错误', icon: 'none' })
      }
    },
    
    /**
     * 暂时跳过
     */
    skipForNow() {
      uni.switchTab({ url: '/pages/index/index' })
    }
  }
}
</script>

<style lang="scss" scoped>
.page-landing {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: $echo-spacing-lg;
  background: linear-gradient(180deg, $echo-primary-light 0%, $echo-bg-page 60%);
}

// 加载状态
.loading-state {
  text-align: center;
}

.loading-icon {
  display: block;
  font-size: 120rpx;
  animation: pulse 1.5s ease-in-out infinite;
}

.loading-text {
  display: block;
  margin-top: $echo-spacing-lg;
  font-size: $echo-font-lg;
  color: $echo-primary-dark;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

// 内容区
.landing-content {
  text-align: center;
  width: 100%;
}

.landing-icon {
  font-size: 120rpx;
  margin-bottom: $echo-spacing-md;
}

.landing-title {
  display: block;
  font-size: 48rpx;
  font-weight: 700;
  color: $echo-primary-dark;
  margin-bottom: $echo-spacing-xs;
}

.landing-subtitle {
  display: block;
  font-size: $echo-font-lg;
  color: $echo-text-secondary;
}

// 匿名提示
.anonymous-card {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: $echo-spacing-xl;
  padding: $echo-spacing-md;
  background-color: $echo-bg-card;
  border-radius: $echo-radius-lg;
  box-shadow: $echo-shadow-sm;
  gap: $echo-spacing-sm;
}

.anonymous-icon {
  font-size: 40rpx;
}

.anonymous-text {
  font-size: $echo-font-sm;
  color: $echo-text-secondary;
}

// 操作按钮
.action-buttons {
  margin-top: $echo-spacing-xl;
}

.action-btn {
  height: 96rpx;
  border-radius: $echo-radius-round;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: $echo-font-lg;
  font-weight: 600;
  margin-bottom: $echo-spacing-sm;
  
  &--primary {
    background: linear-gradient(135deg, $echo-primary, $echo-secondary);
    color: $echo-text-inverse;
    box-shadow: $echo-shadow-lg;
  }
  
  &--secondary {
    background-color: $echo-bg-card;
    color: $echo-text-secondary;
  }
}
</style>
