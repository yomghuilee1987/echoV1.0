<!--
  ========================================
  共同标签匹配页
  ========================================
  
  【功能说明】
  通过填写只有双方知道的共同记忆标签进行匹配
-->

<template>
  <view class="page-tags">
    <!-- 顶部装饰 -->
    <view class="tags-header">
      <view class="tags-icon">🏷️</view>
      <text class="tags-title">共同记忆匹配</text>
      <text class="tags-subtitle">写下只有你们知道的秘密</text>
    </view>
    
    <!-- 标签输入区 -->
    <view class="tags-section">
      <text class="section-label">添加标签（最多5个）</text>
      
      <!-- 已添加的标签 -->
      <view class="tags-list">
        <view 
          v-for="(tag, index) in tags" 
          :key="index"
          class="tag-item"
        >
          <text class="tag-text">{{ tag }}</text>
          <text class="tag-remove" @tap="removeTag(index)">×</text>
        </view>
        
        <!-- 添加按钮 -->
        <view 
          v-if="tags.length < 5" 
          class="tag-add"
          @tap="showAddTag"
        >
          <text>+ 添加</text>
        </view>
      </view>
      
      <!-- 示例提示 -->
      <view class="tags-examples">
        <text class="examples-title">💡 标签示例：</text>
        <view class="examples-list">
          <text 
            v-for="example in examples" 
            :key="example"
            class="example-item"
            @tap="addExample(example)"
          >{{ example }}</text>
        </view>
      </view>
    </view>
    
    <!-- 匹配说明 -->
    <view class="match-rule">
      <text class="rule-icon">⚡</text>
      <text class="rule-text">标签重合度达到60%即可匹配成功</text>
    </view>
    
    <!-- 提交按钮 -->
    <view 
      class="submit-btn"
      :class="{ 'submit-btn--disabled': tags.length < 2 || isSubmitting }"
      @tap="submitMatch"
    >
      <text>{{ isSubmitting ? '寻找中...' : '开始寻找' }}</text>
    </view>
    
    <!-- 添加标签弹窗 -->
    <view v-if="showTagInput" class="modal-mask" @tap="showTagInput = false">
      <view class="modal-content" @tap.stop>
        <text class="modal-title">添加标签</text>
        <input
          class="modal-input"
          v-model="newTag"
          placeholder="输入一个只有你们知道的记忆"
          :maxlength="20"
          focus
          @confirm="confirmAddTag"
        />
        <view class="modal-buttons">
          <view class="modal-btn modal-btn--cancel" @tap="showTagInput = false">
            <text>取消</text>
          </view>
          <view class="modal-btn modal-btn--confirm" @tap="confirmAddTag">
            <text>添加</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
/**
 * 共同标签匹配页逻辑
 */

export default {
  data() {
    return {
      // 已添加的标签
      tags: [],
      
      // 新标签输入
      newTag: '',
      
      // 显示输入弹窗
      showTagInput: false,
      
      // 提交状态
      isSubmitting: false,
      
      // 示例标签
      examples: [
        '高三5班',
        '2024平安夜',
        '图书馆三楼',
        '咖啡厅角落',
        '雨天的公交站'
      ]
    }
  },
  
  methods: {
    /**
     * 显示添加标签弹窗
     */
    showAddTag() {
      this.newTag = ''
      this.showTagInput = true
    },
    
    /**
     * 确认添加标签
     */
    confirmAddTag() {
      const tag = this.newTag.trim()
      
      if (!tag) {
        uni.showToast({ title: '请输入标签内容', icon: 'none' })
        return
      }
      
      if (this.tags.includes(tag)) {
        uni.showToast({ title: '标签已存在', icon: 'none' })
        return
      }
      
      if (this.tags.length >= 5) {
        uni.showToast({ title: '最多添加5个标签', icon: 'none' })
        return
      }
      
      this.tags.push(tag)
      this.showTagInput = false
      this.newTag = ''
    },
    
    /**
     * 移除标签
     */
    removeTag(index) {
      this.tags.splice(index, 1)
    },
    
    /**
     * 添加示例标签
     */
    addExample(example) {
      if (this.tags.includes(example)) {
        uni.showToast({ title: '标签已存在', icon: 'none' })
        return
      }
      
      if (this.tags.length >= 5) {
        uni.showToast({ title: '最多添加5个标签', icon: 'none' })
        return
      }
      
      this.tags.push(example)
    },
    
    /**
     * 提交匹配
     */
    async submitMatch() {
      if (this.tags.length < 2 || this.isSubmitting) return
      
      this.isSubmitting = true
      
      try {
        const result = await wx.cloud.callFunction({
          name: 'crushAdd',
          data: {
            matchType: 'tags',
            tags: this.tags
          }
        })
        
        console.log('[TagsMatch] 结果:', result)
        
        const { code, data } = result.result || {}
        
        if (code === 'MATCHED') {
          uni.showModal({
            title: '💕 匹配成功！',
            content: `找到了与你有 ${data.matchedTags.length} 个共同记忆的人！`,
            showCancel: false,
            success: () => {
              uni.navigateTo({ url: '/pages/match/success' })
            }
          })
        } else {
          uni.showToast({
            title: '已记录，等待有缘人~',
            icon: 'none',
            duration: 2000
          })
          
          setTimeout(() => {
            uni.navigateBack()
          }, 2000)
        }
        
      } catch (error) {
        console.error('[TagsMatch] 错误:', error)
        uni.showToast({ title: '网络错误，请重试', icon: 'none' })
        
      } finally {
        this.isSubmitting = false
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.page-tags {
  min-height: 100vh;
  padding: $echo-spacing-lg $echo-spacing-md;
  background: linear-gradient(180deg, $echo-primary-light 0%, $echo-bg-page 40%);
}

// 顶部区域
.tags-header {
  text-align: center;
  padding: $echo-spacing-md 0;
}

.tags-icon {
  font-size: 80rpx;
  margin-bottom: $echo-spacing-sm;
}

.tags-title {
  display: block;
  font-size: $echo-font-xl;
  font-weight: 700;
  color: $echo-primary-dark;
  margin-bottom: $echo-spacing-xs;
}

.tags-subtitle {
  display: block;
  font-size: $echo-font-md;
  color: $echo-text-secondary;
}

// 标签区域
.tags-section {
  margin-top: $echo-spacing-lg;
  padding: $echo-spacing-md;
  background-color: $echo-bg-card;
  border-radius: $echo-radius-lg;
  box-shadow: $echo-shadow-sm;
}

.section-label {
  display: block;
  font-size: $echo-font-md;
  font-weight: 600;
  color: $echo-text-primary;
  margin-bottom: $echo-spacing-sm;
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: $echo-spacing-sm;
}

.tag-item {
  display: flex;
  align-items: center;
  padding: $echo-spacing-xs $echo-spacing-sm;
  background: linear-gradient(135deg, $echo-primary, $echo-secondary);
  border-radius: $echo-radius-round;
  color: $echo-text-inverse;
}

.tag-text {
  font-size: $echo-font-sm;
  margin-right: $echo-spacing-xs;
}

.tag-remove {
  font-size: $echo-font-md;
  opacity: 0.8;
}

.tag-add {
  display: flex;
  align-items: center;
  padding: $echo-spacing-xs $echo-spacing-sm;
  background-color: $echo-bg-input;
  border-radius: $echo-radius-round;
  border: 2rpx dashed $echo-border-normal;
  
  text {
    font-size: $echo-font-sm;
    color: $echo-text-secondary;
  }
}

// 示例标签
.tags-examples {
  margin-top: $echo-spacing-md;
  padding-top: $echo-spacing-md;
  border-top: 1rpx solid $echo-divider;
}

.examples-title {
  display: block;
  font-size: $echo-font-sm;
  color: $echo-text-secondary;
  margin-bottom: $echo-spacing-xs;
}

.examples-list {
  display: flex;
  flex-wrap: wrap;
  gap: $echo-spacing-xs;
}

.example-item {
  padding: 6rpx 16rpx;
  background-color: $echo-bg-input;
  border-radius: $echo-radius-round;
  font-size: $echo-font-xs;
  color: $echo-text-secondary;
  
  &:active {
    background-color: $echo-primary-light;
    color: $echo-primary-dark;
  }
}

// 匹配规则
.match-rule {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: $echo-spacing-lg;
  gap: $echo-spacing-xs;
}

.rule-icon {
  font-size: $echo-font-md;
}

.rule-text {
  font-size: $echo-font-sm;
  color: $echo-text-secondary;
}

// 提交按钮
.submit-btn {
  margin-top: $echo-spacing-xl;
  height: 96rpx;
  background: linear-gradient(135deg, $echo-primary, $echo-secondary);
  border-radius: $echo-radius-round;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $echo-text-inverse;
  font-size: $echo-font-lg;
  font-weight: 600;
  box-shadow: $echo-shadow-lg;
  
  &--disabled {
    opacity: 0.5;
  }
}

// 弹窗
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: $echo-bg-mask;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: $echo-zindex-modal;
}

.modal-content {
  width: 80%;
  background-color: $echo-bg-card;
  border-radius: $echo-radius-lg;
  padding: $echo-spacing-lg;
}

.modal-title {
  display: block;
  text-align: center;
  font-size: $echo-font-lg;
  font-weight: 600;
  color: $echo-text-primary;
  margin-bottom: $echo-spacing-md;
}

.modal-input {
  width: 100%;
  height: 80rpx;
  padding: 0 $echo-spacing-sm;
  background-color: $echo-bg-input;
  border-radius: $echo-radius-md;
  font-size: $echo-font-md;
}

.modal-buttons {
  display: flex;
  gap: $echo-spacing-sm;
  margin-top: $echo-spacing-lg;
}

.modal-btn {
  flex: 1;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: $echo-radius-round;
  font-size: $echo-font-md;
  
  &--cancel {
    background-color: $echo-bg-input;
    color: $echo-text-secondary;
  }
  
  &--confirm {
    background: linear-gradient(135deg, $echo-primary, $echo-secondary);
    color: $echo-text-inverse;
  }
}
</style>
