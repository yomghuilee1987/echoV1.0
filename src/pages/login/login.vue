<!--
  ========================================
  首页 - Echo (回响)
  ========================================
  
  【设计理念】
  深邃的深蓝背景 + 萤火虫光点 + 呼吸圆环 Logo + 悬浮输入框
  输入数字时圆环加速旋转，增加紧张感
-->

<template>
  <!-- 页面容器 -->
  <view class="page-home">
    <!-- 萤火虫背景 -->
    <view class="fireflies">
      <view 
        v-for="(firefly, index) in fireflies" 
        :key="index"
        class="firefly"
        :style="{
          left: firefly.x + '%',
          top: firefly.y + '%',
          animationDelay: firefly.delay + 's',
          animationDuration: firefly.duration + 's'
        }"
      ></view>
    </view>
    
    <!-- 中央圆环 Logo -->
    <view class="ring-container">
      <view class="ring">
        <view class="ring__inner">
          <text class="ring__text">E</text>
        </view>
      </view>
      
      <!-- 提示文字 -->
      <text class="hint-text">念念不忘，必有回响</text>
    </view>
    
    <!-- 底部卡片流（可选功能入口） -->
    <view class="card-flow">
      <view class="glass-card" @tap="goToMatch">
        <text class="glass-card__icon">💫</text>
        <text class="glass-card__title">寻找回响</text>
        <text class="glass-card__desc">输入 TA 的联系方式，开始寻找</text>
      </view>
      
      <view class="glass-card" @tap="skipToHome">
        <text class="glass-card__icon">📝</text>
        <text class="glass-card__title">写下心事</text>
        <text class="glass-card__desc">记录今天的心情，等待共鸣</text>
      </view>
    </view>
  </view>
</template>

<script>
/**
 * 首页逻辑层
 */
export default {
  data() {
    return {
      // 萤火虫数据
      fireflies: [],
      
      // 输入的手机号
      phoneNumber: '',
      
      // 是否正在输入
      isTyping: false,
      
      // 输入定时器
      typingTimer: null
    }
  },
  
  onLoad() {
    // 生成萤火虫
    this.generateFireflies()
  },
  
  methods: {
    /**
     * 生成萤火虫
     */
    generateFireflies() {
      const count = 15
      this.fireflies = []
      
      for (let i = 0; i < count; i++) {
        this.fireflies.push({
          x: Math.random() * 100,
          y: Math.random() * 100,
          delay: Math.random() * 5,
          duration: 3 + Math.random() * 4
        })
      }
    },
    
    /**
     * 处理输入
     */
    handleInput(e) {
      // 开始输入，圆环加速
      this.isTyping = true
      
      // 清除之前的定时器
      if (this.typingTimer) {
        clearTimeout(this.typingTimer)
      }
      
      // 停止输入 1 秒后，圆环恢复正常速度
      this.typingTimer = setTimeout(() => {
        this.isTyping = false
      }, 1000)
      
      // 如果输入了 11 位，自动触发搜索
      if (this.phoneNumber.length === 11) {
        this.handleSearch()
      }
    },
    
    /**
     * 输入框失焦
     */
    handleBlur() {
      this.isTyping = false
    },
    
    /**
     * 执行搜索
     */
    handleSearch() {
      if (this.phoneNumber.length !== 11) {
        uni.showToast({
          title: '请输入 11 位手机号',
          icon: 'none'
        })
        return
      }
      
      // 跳转到匹配页面
      uni.navigateTo({
        url: `/pages/match/contact?type=phone&value=${this.phoneNumber}`
      })
    },
    
    /**
     * 跳转到匹配页面
     */
    goToMatch() {
      uni.navigateTo({
        url: '/pages/match/input'
      })
    },
    
    /**
     * 跳过，进入首页
     */
    skipToHome() {
      uni.setStorageSync('isGuest', true)
      uni.switchTab({
        url: '/pages/index/index'
      })
    }
  }
}
</script>

<style lang="scss" scoped>
/**
 * 首页样式 - 沉浸式设计
 */

.page-home {
  min-height: 100vh;
  background: linear-gradient(180deg, #0F172A 0%, #1E293B 100%);
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

// 萤火虫背景
.fireflies {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 0;
}

.firefly {
  position: absolute;
  width: 8rpx;
  height: 8rpx;
  background: radial-gradient(circle, #FFD700 0%, rgba(255, 215, 0, 0) 70%);
  border-radius: 50%;
  animation: firefly-float 5s ease-in-out infinite, firefly-glow 2s ease-in-out infinite;
  
  &::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 20rpx;
    height: 20rpx;
    background: radial-gradient(circle, rgba(255, 215, 0, 0.3) 0%, rgba(255, 215, 0, 0) 70%);
    border-radius: 50%;
  }
}

@keyframes firefly-float {
  0%, 100% {
    transform: translate(0, 0);
  }
  25% {
    transform: translate(20rpx, -30rpx);
  }
  50% {
    transform: translate(-10rpx, -50rpx);
  }
  75% {
    transform: translate(30rpx, -20rpx);
  }
}

@keyframes firefly-glow {
  0%, 100% {
    opacity: 0.3;
  }
  50% {
    opacity: 1;
  }
}

// 圆环容器
.ring-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 1;
}

// 圆环 Logo
.ring {
  width: 280rpx;
  height: 280rpx;
  border-radius: 50%;
  border: 4rpx solid transparent;
  background: 
    linear-gradient(#0F172A, #0F172A) padding-box,
    linear-gradient(135deg, #7C4DFF, #FFD700, #7C4DFF) border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: ring-rotate 8s linear infinite, ring-breathe 3s ease-in-out infinite;
  
  // 输入时加速旋转
  &--fast {
    animation: ring-rotate 2s linear infinite, ring-breathe 1s ease-in-out infinite;
  }
  
  &__inner {
    width: 240rpx;
    height: 240rpx;
    border-radius: 50%;
    background: rgba(15, 23, 42, 0.9);
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1rpx solid rgba(255, 255, 255, 0.1);
  }
  
  &__text {
    font-size: 100rpx;
    font-weight: 700;
    color: #7C4DFF;
    text-shadow: 0 0 20rpx rgba(124, 77, 255, 0.5);
  }
}

@keyframes ring-rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes ring-breathe {
  0%, 100% {
    box-shadow: 0 0 30rpx rgba(124, 77, 255, 0.3);
  }
  50% {
    box-shadow: 0 0 60rpx rgba(124, 77, 255, 0.6);
  }
}

// 输入框容器
.input-container {
  margin-top: 80rpx;
  position: relative;
  width: 600rpx;
}

.input-field {
  width: 100%;
  height: 100rpx;
  background: rgba(255, 255, 255, 0.08);
  border: 1rpx solid rgba(255, 255, 255, 0.1);
  border-radius: 50rpx;
  padding: 0 40rpx;
  font-size: 32rpx;
  color: #E2E8F0;
  text-align: center;
  letter-spacing: 4rpx;
  
  &:focus {
    border-color: rgba(124, 77, 255, 0.5);
    background: rgba(255, 255, 255, 0.12);
  }
}

.input-placeholder {
  color: rgba(148, 163, 184, 0.6);
  text-align: center;
}

.input-glow {
  position: absolute;
  bottom: -10rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 80%;
  height: 20rpx;
  background: radial-gradient(ellipse, rgba(124, 77, 255, 0.3) 0%, transparent 70%);
  filter: blur(10rpx);
}

// 提示文字
.hint-text {
  margin-top: 40rpx;
  font-size: 24rpx;
  color: rgba(148, 163, 184, 0.6);
  letter-spacing: 8rpx;
}

// 底部卡片流
.card-flow {
  position: absolute;
  bottom: 80rpx;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  gap: 24rpx;
  padding: 0 32rpx;
  z-index: 1;
}

// 毛玻璃卡片
.glass-card {
  flex: 1;
  max-width: 320rpx;
  padding: 32rpx 24rpx;
  background: rgba(255, 255, 255, 0.08);
  border: 1rpx solid rgba(255, 255, 255, 0.1);
  border-radius: 24rpx;
  backdrop-filter: blur(10px);
  display: flex;
  flex-direction: column;
  align-items: center;
  
  &:active {
    background: rgba(255, 255, 255, 0.12);
    transform: scale(0.98);
  }
  
  &__icon {
    font-size: 48rpx;
    margin-bottom: 16rpx;
  }
  
  &__title {
    font-size: 28rpx;
    font-weight: 600;
    color: #E2E8F0;
    margin-bottom: 8rpx;
  }
  
  &__desc {
    font-size: 22rpx;
    color: rgba(148, 163, 184, 0.8);
    text-align: center;
  }
}
</style>
