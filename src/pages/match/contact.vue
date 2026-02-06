<!--
  ========================================
  联系方式匹配页 - 手机号/邮箱/QQ号
  ========================================
  
  【功能说明】
  统一处理三种联系方式匹配：
  - type=phone: 手机号匹配
  - type=email: 邮箱匹配
  - type=qq: QQ号匹配
-->

<template>
  <view class="page-contact">
    <!-- 顶部装饰 -->
    <view class="contact-header">
      <view class="contact-icon">{{ typeConfig.icon }}</view>
      <text class="contact-title">{{ typeConfig.title }}</text>
      <text class="contact-subtitle">{{ typeConfig.subtitle }}</text>
    </view>
    
    <!-- 输入区 -->
    <view class="input-section">
      <view class="input-wrapper">
        <input
          class="contact-input"
          :type="inputType"
          v-model="inputValue"
          :placeholder="typeConfig.placeholder"
          :maxlength="typeConfig.maxlength"
          @input="onInput"
        />
        <!-- 清除按钮 -->
        <view v-if="inputValue" class="input-clear" @tap="inputValue = ''">
          <text>×</text>
        </view>
      </view>
      
      <!-- 格式提示 -->
      <text v-if="inputError" class="input-error">{{ inputError }}</text>
    </view>
    
    <!-- 给 TA 的悄悄话 -->
    <view class="message-section">
      <text class="message-label">给 TA 的悄悄话（可选）</text>
      <textarea
        class="message-input"
        v-model="secretMessage"
        placeholder="匹配成功后 TA 会看到这段话..."
        :maxlength="100"
      />
    </view>
    
    <!-- 隐私说明 -->
    <view class="privacy-notice">
      <text class="privacy-icon">🔒</text>
      <text class="privacy-text">我们会对信息加密处理，绝不存储明文</text>
    </view>
    
    <!-- 提交按钮 -->
    <view 
      class="submit-btn"
      :class="{ 'submit-btn--disabled': !isValid || isSubmitting }"
      @tap="submitMatch"
    >
      <text>{{ isSubmitting ? '寻找中...' : '开始寻找回响' }}</text>
    </view>
  </view>
</template>

<script>
/**
 * 联系方式匹配页逻辑
 */

// 简易哈希函数（实际项目请使用 crypto-js 的 MD5）
const simpleHash = (str) => {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  const hashStr = Math.abs(hash).toString(16).padStart(8, '0')
  return (hashStr + hashStr + hashStr + hashStr).substring(0, 32)
}

// 类型配置
const TYPE_CONFIG = {
  phone: {
    icon: '📱',
    title: '手机号匹配',
    subtitle: '输入 TA 的手机号，等待缘分回应',
    placeholder: '请输入11位手机号',
    maxlength: 11,
    pattern: /^1[3-9]\d{9}$/,
    errorMsg: '请输入正确的手机号格式'
  },
  email: {
    icon: '📧',
    title: '邮箱匹配',
    subtitle: '输入 TA 的邮箱地址，寻找你的回响',
    placeholder: '请输入邮箱地址',
    maxlength: 50,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    errorMsg: '请输入正确的邮箱格式'
  },
  qq: {
    icon: '🐧',
    title: 'QQ号匹配',
    subtitle: '输入 TA 的QQ号，看看是否有回响',
    placeholder: '请输入QQ号',
    maxlength: 12,
    pattern: /^[1-9]\d{4,11}$/,
    errorMsg: '请输入正确的QQ号格式'
  }
}

export default {
  data() {
    return {
      // 匹配类型
      matchType: 'phone',
      
      // 输入值
      inputValue: '',
      
      // 悄悄话
      secretMessage: '',
      
      // 错误提示
      inputError: '',
      
      // 提交状态
      isSubmitting: false
    }
  },
  
  computed: {
    typeConfig() {
      return TYPE_CONFIG[this.matchType] || TYPE_CONFIG.phone
    },
    
    inputType() {
      return this.matchType === 'phone' || this.matchType === 'qq' ? 'number' : 'text'
    },
    
    isValid() {
      return this.typeConfig.pattern.test(this.inputValue)
    }
  },
  
  onLoad(options) {
    if (options.type && TYPE_CONFIG[options.type]) {
      this.matchType = options.type
    }
  },
  
  methods: {
    /**
     * 输入处理
     */
    onInput() {
      this.inputError = ''
      
      // 实时校验
      if (this.inputValue && !this.isValid) {
        // 只在达到一定长度后才显示错误
        const minLen = this.matchType === 'phone' ? 11 : 
                       this.matchType === 'qq' ? 5 : 5
        if (this.inputValue.length >= minLen) {
          this.inputError = this.typeConfig.errorMsg
        }
      }
    },
    
    /**
     * 提交匹配请求
     */
    async submitMatch() {
      if (this.isSubmitting || !this.isValid) return
      
      this.isSubmitting = true
      
      try {
        // 加密处理
        const targetHash = simpleHash(this.inputValue.toLowerCase().trim())
        
        console.log(`[ContactMatch] 类型: ${this.matchType}, 哈希: ${targetHash}`)
        
        // 调用云函数
        const result = await wx.cloud.callFunction({
          name: 'crushAdd',
          data: {
            matchType: this.matchType,
            targetHash: targetHash,
            message: this.secretMessage
          }
        })
        
        console.log('[ContactMatch] 结果:', result)
        
        const { code, data } = result.result || {}
        
        if (code === 'MATCHED') {
          // 匹配成功！
          uni.showModal({
            title: '💕 匹配成功！',
            content: '你们双向奔赴了！',
            showCancel: false,
            success: () => {
              uni.navigateTo({ url: '/pages/match/success' })
            }
          })
        } else {
          // 等待中
          uni.showToast({
            title: '已记录，等待 TA 的回响~',
            icon: 'none',
            duration: 2000
          })
          
          setTimeout(() => {
            uni.navigateBack()
          }, 2000)
        }
        
      } catch (error) {
        console.error('[ContactMatch] 错误:', error)
        
        uni.showToast({
          title: '网络错误，请重试',
          icon: 'none'
        })
        
      } finally {
        this.isSubmitting = false
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.page-contact {
  min-height: 100vh;
  padding: $echo-spacing-xl $echo-spacing-md;
  background: linear-gradient(180deg, $echo-primary-light 0%, $echo-bg-page 50%);
}

// 顶部区域
.contact-header {
  text-align: center;
  padding: $echo-spacing-lg 0;
}

.contact-icon {
  font-size: 100rpx;
  margin-bottom: $echo-spacing-sm;
}

.contact-title {
  display: block;
  font-size: $echo-font-xl;
  font-weight: 700;
  color: $echo-primary-dark;
  margin-bottom: $echo-spacing-xs;
}

.contact-subtitle {
  display: block;
  font-size: $echo-font-md;
  color: $echo-text-secondary;
}

// 输入区域
.input-section {
  margin-top: $echo-spacing-lg;
}

.input-wrapper {
  position: relative;
  background-color: $echo-bg-card;
  border-radius: $echo-radius-lg;
  box-shadow: $echo-shadow-md;
}

.contact-input {
  width: 100%;
  height: 100rpx;
  padding: 0 $echo-spacing-lg;
  font-size: $echo-font-lg;
  color: $echo-text-primary;
  text-align: center;
  letter-spacing: 2rpx;
}

.input-clear {
  position: absolute;
  right: $echo-spacing-md;
  top: 50%;
  transform: translateY(-50%);
  width: 48rpx;
  height: 48rpx;
  background-color: $echo-text-placeholder;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $echo-text-inverse;
}

.input-error {
  display: block;
  margin-top: $echo-spacing-sm;
  color: $echo-primary;
  font-size: $echo-font-sm;
  text-align: center;
}

// 悄悄话区域
.message-section {
  margin-top: $echo-spacing-lg;
}

.message-label {
  display: block;
  font-size: $echo-font-sm;
  color: $echo-text-secondary;
  margin-bottom: $echo-spacing-xs;
}

.message-input {
  width: 100%;
  height: 120rpx;
  padding: $echo-spacing-sm;
  background-color: $echo-bg-card;
  border-radius: $echo-radius-md;
  font-size: $echo-font-md;
  color: $echo-text-primary;
  box-shadow: $echo-shadow-sm;
}

// 隐私说明
.privacy-notice {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: $echo-spacing-lg;
  gap: $echo-spacing-xs;
}

.privacy-icon {
  font-size: $echo-font-md;
}

.privacy-text {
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
  
  &:active {
    opacity: 0.8;
  }
}
</style>
