<!--
  ========================================
  匹配结果页
  ========================================
-->

<template>
  <view class="page-match-result">
    <!-- 匹配成功状态 -->
    <view v-if="matched" class="result-success">
      <view class="result-icon">💕</view>
      <text class="result-title">恭喜！你们互相暗恋对方</text>
      <text class="result-subtitle">缘分让你们相遇</text>
      
      <!-- TODO: 显示对方的公开日记 -->
      <view class="diary-preview">
        <text class="diary-preview-title">TA的心情日记即将解锁...</text>
      </view>
    </view>
    
    <!-- 等待状态 -->
    <view v-else class="result-waiting">
      <view class="result-icon">💭</view>
      <text class="result-title">已记录你的心意</text>
      <text class="result-subtitle">等待TA的回响...</text>
      
      <view class="waiting-hint">
        <text>如果TA也输入了你的手机号</text>
        <text>你们就会匹配成功哦~</text>
      </view>
    </view>
    
    <!-- 返回按钮 -->
    <view class="back-btn" @tap="goBack">
      <text>返回首页</text>
    </view>
  </view>
</template>

<script>
// 导入 AppRouter 路由封装类（禁止直接使用 uni.navigateTo）
import { AppRouter, ROUTES } from '@/common/AppRouter.js'

export default {
  data() {
    return {
      // 是否匹配成功
      matched: false
    }
  },
  
  onLoad(options) {
    // 获取页面参数
    this.matched = options.matched === 'true'
  },
  
  methods: {
    goBack() {
      AppRouter.reLaunch(ROUTES.INDEX)
    }
  }
}
</script>

<style lang="scss" scoped>
.page-match-result {
  min-height: 100vh;
  padding: $echo-spacing-xl $echo-spacing-md;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.result-success,
.result-waiting {
  text-align: center;
}

.result-icon {
  font-size: 160rpx;
  margin-bottom: $echo-spacing-lg;
}

.result-title {
  display: block;
  font-size: $echo-font-xl;
  font-weight: 700;
  color: $echo-text-primary;
  margin-bottom: $echo-spacing-sm;
}

.result-subtitle {
  display: block;
  font-size: $echo-font-md;
  color: $echo-text-secondary;
}

.diary-preview,
.waiting-hint {
  margin-top: $echo-spacing-xl;
  padding: $echo-spacing-lg;
  background-color: $echo-bg-card;
  border-radius: $echo-radius-lg;
  
  text {
    display: block;
    color: $echo-text-secondary;
    font-size: $echo-font-md;
    line-height: 1.8;
  }
}

.back-btn {
  margin-top: $echo-spacing-xl;
  padding: $echo-spacing-md $echo-spacing-xl;
  background-color: $echo-primary;
  border-radius: $echo-radius-round;
  color: $echo-text-inverse;
  font-size: $echo-font-md;
}
</style>
