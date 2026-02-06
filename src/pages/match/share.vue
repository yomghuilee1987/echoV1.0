<!--
  ========================================
  分享链接匹配页 - 匿名告白链接
  ========================================
  
  【功能说明】
  生成专属告白链接发给暗恋对象，
  对方点击并表白即可匹配成功
-->

<template>
  <view class="page-share">
    <!-- 顶部装饰 -->
    <view class="share-header">
      <view class="share-icon">🔗</view>
      <text class="share-title">匿名告白链接</text>
      <text class="share-subtitle">生成专属链接发给 TA，勇敢迈出第一步</text>
    </view>
    
    <!-- 链接预览卡片 -->
    <view class="preview-card">
      <view class="preview-cover">
        <text class="preview-emoji">💕</text>
      </view>
      <view class="preview-content">
        <text class="preview-title">有人偷偷喜欢你</text>
        <text class="preview-desc">点击查看是谁在等待你的回响...</text>
      </view>
    </view>
    
    <!-- 给 TA 的悄悄话 -->
    <view class="message-section">
      <text class="message-label">给 TA 的悄悄话（匹配后可见）</text>
      <textarea
        class="message-input"
        v-model="secretMessage"
        placeholder="写下你想对 TA 说的话..."
        :maxlength="200"
      />
      <text class="message-count">{{ secretMessage.length }}/200</text>
    </view>
    
    <!-- 分享按钮 -->
    <button 
      class="share-btn"
      open-type="share"
      :disabled="isGenerating"
    >
      <text class="share-btn-icon">📤</text>
      <text>发送给 TA</text>
    </button>
    
    <!-- 使用说明 -->
    <view class="share-tips">
      <text class="tips-title">💡 使用说明</text>
      <view class="tips-list">
        <text class="tips-item">1. 点击按钮分享给你的暗恋对象</text>
        <text class="tips-item">2. 对方点击链接进入小程序</text>
        <text class="tips-item">3. 如果 TA 也点击"我也喜欢"，匹配成功！</text>
        <text class="tips-item">4. 匹配成功前，对方不知道是谁</text>
      </view>
    </view>
  </view>
</template>

<script>
/**
 * 分享链接匹配页逻辑
 */

// 生成唯一分享码
const generateShareCode = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 8)
}

export default {
  data() {
    return {
      // 悄悄话
      secretMessage: '',
      
      // 分享码
      shareCode: '',
      
      // 生成状态
      isGenerating: false
    }
  },
  
  onLoad() {
    // 预生成分享码
    this.shareCode = generateShareCode()
  },
  
  /**
   * 小程序分享配置
   */
  onShareAppMessage() {
    return {
      title: '有人偷偷喜欢你 💕',
      path: `/pages/match/landing?code=${this.shareCode}`,
      imageUrl: '/static/share-cover.png',
      success: () => {
        this.saveShareRecord()
      }
    }
  },
  
  methods: {
    /**
     * 保存分享记录到云端
     */
    async saveShareRecord() {
      try {
        await wx.cloud.callFunction({
          name: 'crushAdd',
          data: {
            matchType: 'share',
            shareCode: this.shareCode,
            message: this.secretMessage
          }
        })
        
        console.log('[Share] 分享记录已保存')
        
        uni.showToast({
          title: '链接已生成，等待回响~',
          icon: 'none'
        })
        
      } catch (error) {
        console.error('[Share] 保存失败:', error)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.page-share {
  min-height: 100vh;
  padding: $echo-spacing-lg $echo-spacing-md;
  background: linear-gradient(180deg, $echo-primary-light 0%, $echo-bg-page 40%);
}

// 顶部区域
.share-header {
  text-align: center;
  padding: $echo-spacing-md 0;
}

.share-icon {
  font-size: 80rpx;
  margin-bottom: $echo-spacing-sm;
}

.share-title {
  display: block;
  font-size: $echo-font-xl;
  font-weight: 700;
  color: $echo-primary-dark;
  margin-bottom: $echo-spacing-xs;
}

.share-subtitle {
  display: block;
  font-size: $echo-font-md;
  color: $echo-text-secondary;
}

// 预览卡片
.preview-card {
  display: flex;
  align-items: center;
  margin-top: $echo-spacing-lg;
  padding: $echo-spacing-md;
  background-color: $echo-bg-card;
  border-radius: $echo-radius-lg;
  box-shadow: $echo-shadow-md;
}

.preview-cover {
  width: 120rpx;
  height: 120rpx;
  background: linear-gradient(135deg, $echo-primary, $echo-secondary);
  border-radius: $echo-radius-md;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: $echo-spacing-md;
}

.preview-emoji {
  font-size: 60rpx;
}

.preview-content {
  flex: 1;
}

.preview-title {
  display: block;
  font-size: $echo-font-lg;
  font-weight: 600;
  color: $echo-text-primary;
  margin-bottom: $echo-spacing-xs;
}

.preview-desc {
  display: block;
  font-size: $echo-font-sm;
  color: $echo-text-secondary;
}

// 悄悄话区域
.message-section {
  margin-top: $echo-spacing-lg;
  position: relative;
}

.message-label {
  display: block;
  font-size: $echo-font-sm;
  color: $echo-text-secondary;
  margin-bottom: $echo-spacing-xs;
}

.message-input {
  width: 100%;
  height: 160rpx;
  padding: $echo-spacing-sm;
  background-color: $echo-bg-card;
  border-radius: $echo-radius-md;
  font-size: $echo-font-md;
  color: $echo-text-primary;
  box-shadow: $echo-shadow-sm;
}

.message-count {
  position: absolute;
  right: $echo-spacing-sm;
  bottom: $echo-spacing-sm;
  font-size: $echo-font-xs;
  color: $echo-text-placeholder;
}

// 分享按钮
.share-btn {
  margin-top: $echo-spacing-xl;
  height: 96rpx;
  background: linear-gradient(135deg, $echo-primary, $echo-secondary) !important;
  border-radius: $echo-radius-round !important;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $echo-text-inverse;
  font-size: $echo-font-lg;
  font-weight: 600;
  box-shadow: $echo-shadow-lg;
  border: none;
  
  &::after {
    border: none;
  }
}

.share-btn-icon {
  margin-right: $echo-spacing-xs;
}

// 使用说明
.share-tips {
  margin-top: $echo-spacing-xl;
  padding: $echo-spacing-md;
  background-color: rgba(var(--accent-color-rgb), 0.05);
  border-radius: $echo-radius-md;
}

.tips-title {
  display: block;
  font-size: $echo-font-md;
  font-weight: 600;
  color: $echo-text-primary;
  margin-bottom: $echo-spacing-sm;
}

.tips-list {
  display: flex;
  flex-direction: column;
  gap: $echo-spacing-xs;
}

.tips-item {
  font-size: $echo-font-sm;
  color: $echo-text-secondary;
  line-height: 1.6;
}
</style>
