<!--
  ========================================
  匹配模式选择页 - 寻找回响
  ========================================
  
  【功能说明】
  提供五种匹配模式供用户选择：
  1. 手机号匹配
  2. 邮箱匹配
  3. QQ号匹配
  4. 分享链接匹配
  5. 共同标签匹配
-->

<template>
  <view class="page-match">
    <!-- 顶部装饰 -->
    <view class="match-header">
      <view class="match-icon">💕</view>
      <text class="match-title">寻找你的回响</text>
      <text class="match-subtitle">选择一种方式，开启心动之旅</text>
    </view>
    
    <!-- 匹配模式列表 -->
    <view class="match-modes">
      <!-- 手机号匹配 -->
      <view class="mode-card" @tap="goToMode('phone')">
        <view class="mode-icon">📱</view>
        <view class="mode-info">
          <text class="mode-title">手机号匹配</text>
          <text class="mode-desc">输入 TA 的手机号，等待缘分回应</text>
        </view>
        <text class="mode-arrow">›</text>
      </view>
      
      <!-- 邮箱匹配 -->
      <view class="mode-card" @tap="goToMode('email')">
        <view class="mode-icon">📧</view>
        <view class="mode-info">
          <text class="mode-title">邮箱匹配</text>
          <text class="mode-desc">输入 TA 的邮箱地址，寻找你的回响</text>
        </view>
        <text class="mode-arrow">›</text>
      </view>
      
      <!-- QQ号匹配 -->
      <view class="mode-card" @tap="goToMode('qq')">
        <view class="mode-icon">🐧</view>
        <view class="mode-info">
          <text class="mode-title">QQ号匹配</text>
          <text class="mode-desc">输入 TA 的QQ号，看看是否有回响</text>
        </view>
        <text class="mode-arrow">›</text>
      </view>
      
      <!-- 分享链接匹配 -->
      <view class="mode-card mode-card--highlight" @tap="goToMode('share')">
        <view class="mode-icon">🔗</view>
        <view class="mode-info">
          <text class="mode-title">匿名告白链接</text>
          <text class="mode-desc">生成专属链接发给 TA，对方点击即可匹配</text>
        </view>
        <view class="mode-tag">推荐</view>
        <text class="mode-arrow">›</text>
      </view>
      
      <!-- 共同标签匹配 -->
      <view class="mode-card" @tap="goToMode('tags')">
        <view class="mode-icon">🏷️</view>
        <view class="mode-info">
          <text class="mode-title">共同记忆匹配</text>
          <text class="mode-desc">写下只有你们知道的秘密标签</text>
        </view>
        <text class="mode-arrow">›</text>
      </view>
    </view>
    
    <!-- 底部说明 -->
    <view class="match-footer">
      <text class="footer-icon">🔒</text>
      <text class="footer-text">所有信息均加密处理，绝不泄露隐私</text>
    </view>
  </view>
</template>

<script>
/**
 * 匹配模式选择页逻辑
 */
import { AppRouter, ROUTES } from '@/common/AppRouter.js'

export default {
  methods: {
    /**
     * 跳转到对应的匹配模式页面
     */
    goToMode(mode) {
      switch (mode) {
        case 'phone':
          uni.navigateTo({ url: '/pages/match/contact?type=phone' })
          break
        case 'email':
          uni.navigateTo({ url: '/pages/match/contact?type=email' })
          break
        case 'qq':
          uni.navigateTo({ url: '/pages/match/contact?type=qq' })
          break
        case 'share':
          uni.navigateTo({ url: '/pages/match/share' })
          break
        case 'tags':
          uni.navigateTo({ url: '/pages/match/tags' })
          break
      }
    }
  }
}
</script>

<style lang="scss" scoped>
/**
 * 匹配模式选择页样式
 */

.page-match {
  min-height: 100vh;
  padding: $echo-spacing-lg $echo-spacing-md;
  background: linear-gradient(180deg, $echo-primary-light 0%, $echo-bg-page 40%);
}

// 顶部区域
.match-header {
  text-align: center;
  padding: $echo-spacing-lg 0;
}

.match-icon {
  font-size: 100rpx;
  margin-bottom: $echo-spacing-sm;
}

.match-title {
  display: block;
  font-size: $echo-font-xl;
  font-weight: 700;
  color: $echo-primary-dark;
  margin-bottom: $echo-spacing-xs;
}

.match-subtitle {
  display: block;
  font-size: $echo-font-md;
  color: $echo-text-secondary;
}

// 模式列表
.match-modes {
  margin-top: $echo-spacing-md;
}

.mode-card {
  display: flex;
  align-items: center;
  padding: $echo-spacing-md $echo-spacing-lg;
  background-color: $echo-bg-card;
  border-radius: $echo-radius-lg;
  box-shadow: $echo-shadow-sm;
  margin-bottom: $echo-spacing-sm;
  position: relative;
  
  &:active {
    background-color: $echo-bg-input;
  }
  
  &--highlight {
    border: 2rpx solid $echo-primary;
    background: linear-gradient(135deg, rgba(var(--accent-color-rgb), 0.05), rgba(var(--highlight-rgb), 0.05));
  }
}

.mode-icon {
  font-size: 48rpx;
  margin-right: $echo-spacing-md;
}

.mode-info {
  flex: 1;
}

.mode-title {
  display: block;
  font-size: $echo-font-md;
  font-weight: 600;
  color: $echo-text-primary;
  margin-bottom: 4rpx;
}

.mode-desc {
  display: block;
  font-size: $echo-font-xs;
  color: $echo-text-secondary;
}

.mode-tag {
  position: absolute;
  top: -10rpx;
  right: $echo-spacing-lg;
  padding: 4rpx 16rpx;
  background: linear-gradient(135deg, $echo-primary, $echo-secondary);
  color: $echo-text-inverse;
  font-size: $echo-font-xs;
  border-radius: $echo-radius-round;
}

.mode-arrow {
  font-size: $echo-font-xl;
  color: $echo-text-placeholder;
  margin-left: $echo-spacing-sm;
}

// 底部说明
.match-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: $echo-spacing-xl;
  gap: $echo-spacing-xs;
}

.footer-icon {
  font-size: $echo-font-md;
}

.footer-text {
  font-size: $echo-font-sm;
  color: $echo-text-secondary;
}
</style>

