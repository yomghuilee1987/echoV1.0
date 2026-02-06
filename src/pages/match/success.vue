<!--
  ========================================
  匹配成功页
  ========================================
-->

<template>
  <view class="page-success">
    <!-- 成功动画 -->
    <view class="success-animation">
      <text class="success-icon">💕</text>
      <view class="success-rings">
        <view class="ring ring-1"></view>
        <view class="ring ring-2"></view>
        <view class="ring ring-3"></view>
      </view>
    </view>
    
    <!-- 成功文案 -->
    <text class="success-title">匹配成功！</text>
    <text class="success-subtitle">你们双向奔赴了</text>
    
    <!-- 悄悄话展示 -->
    <view v-if="secretMessage" class="message-card">
      <text class="message-label">Ta 对你说：</text>
      <text class="message-content">"{{ secretMessage }}"</text>
    </view>
    
    <!-- 操作按钮 -->
    <view class="action-buttons">
      <view class="action-btn action-btn--primary" @tap="goToChat">
        <text>💬 开始聊天</text>
      </view>
      <view class="action-btn action-btn--secondary" @tap="goHome">
        <text>返回首页</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      secretMessage: ''
    }
  },
  
  onLoad(options) {
    // 获取悄悄话
    if (options.message) {
      this.secretMessage = decodeURIComponent(options.message)
    }
  },
  
  methods: {
    goToChat() {
      // TODO: 跳转到聊天页面
      uni.showToast({ title: '聊天功能开发中', icon: 'none' })
    },
    
    goHome() {
      uni.switchTab({ url: '/pages/index/index' })
    }
  }
}
</script>

<style lang="scss" scoped>
.page-success {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: $echo-spacing-xl;
  background: linear-gradient(180deg, $echo-primary-light 0%, $echo-bg-page 60%);
}

// 成功动画
.success-animation {
  position: relative;
  width: 200rpx;
  height: 200rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: $echo-spacing-xl;
}

.success-icon {
  font-size: 100rpx;
  z-index: 1;
  animation: pulse 1s ease-in-out infinite;
}

.success-rings {
  position: absolute;
  inset: 0;
}

.ring {
  position: absolute;
  inset: 0;
  border: 4rpx solid $echo-primary;
  border-radius: 50%;
  opacity: 0;
  animation: ripple 2s ease-out infinite;
}

.ring-1 { animation-delay: 0s; }
.ring-2 { animation-delay: 0.5s; }
.ring-3 { animation-delay: 1s; }

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

@keyframes ripple {
  0% {
    transform: scale(0.5);
    opacity: 0.8;
  }
  100% {
    transform: scale(2);
    opacity: 0;
  }
}

// 文案
.success-title {
  font-size: 56rpx;
  font-weight: 700;
  color: $echo-primary-dark;
  margin-bottom: $echo-spacing-xs;
}

.success-subtitle {
  font-size: $echo-font-lg;
  color: $echo-text-secondary;
}

// 悄悄话
.message-card {
  margin-top: $echo-spacing-xl;
  padding: $echo-spacing-lg;
  background-color: $echo-bg-card;
  border-radius: $echo-radius-lg;
  box-shadow: $echo-shadow-md;
  width: 100%;
  max-width: 600rpx;
}

.message-label {
  display: block;
  font-size: $echo-font-sm;
  color: $echo-text-secondary;
  margin-bottom: $echo-spacing-sm;
}

.message-content {
  font-size: $echo-font-lg;
  color: $echo-text-primary;
  font-style: italic;
  line-height: 1.6;
}

// 操作按钮
.action-buttons {
  margin-top: $echo-spacing-xl;
  width: 100%;
  max-width: 600rpx;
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
