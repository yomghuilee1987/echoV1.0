<!--
  ========================================
  MemoryCard 组件 - 记忆卡片
  ========================================
  
  【功能说明】
  时光长廊中的单个日记卡片
  展示对方在匹配前的心情记录
  
  【设计理念】
  1. 高度可定制化，支持后期替换为精美信纸/动态效果
  2. 仅负责展示，不包含数据获取逻辑
  3. 通过插槽和属性实现灵活定制
  
  【后期替换方案】
  - 信纸风格：替换背景图和字体
  - 动态效果：添加 appear 动画
  - 手写风格：接入手写字体
  
  【使用方式】
  <memory-card 
    :diary="diaryData" 
    :show-time="true"
    theme="default"
  />
-->

<template>
  <!-- 
    记忆卡片容器
    支持主题切换：default / paper / romantic
  -->
  <view 
    class="memory-card"
    :class="[`memory-card--${theme}`, { 'memory-card--animated': animated }]"
  >
    <!-- 
      卡片顶部插槽
      后期可插入装饰元素（角标、徽章等）
    -->
    <slot name="header-decoration"></slot>
    
    <!-- 时间标记 -->
    <view v-if="showTime" class="memory-card__time">
      <view class="memory-card__time-dot"></view>
      <text class="memory-card__time-text">{{ formattedTime }}</text>
    </view>
    
    <!-- 卡片主体 -->
    <view class="memory-card__body">
      <!-- 心情标识 -->
      <view class="memory-card__mood">
        <text class="memory-card__mood-emoji">{{ moodEmoji }}</text>
        <text class="memory-card__mood-label">{{ moodLabel }}</text>
      </view>
      
      <!-- 日记内容 -->
      <view v-if="diary.content" class="memory-card__content">
        <!-- 
          内容区域插槽
          后期可替换为手写字体渲染器
        -->
        <slot name="content">
          <text class="memory-card__text">{{ diary.content }}</text>
        </slot>
      </view>
      
      <!-- 图片展示 -->
      <view v-if="diary.images && diary.images.length" class="memory-card__images">
        <image 
          v-for="(img, index) in displayImages"
          :key="index"
          :src="img"
          mode="aspectFill"
          class="memory-card__image"
          @tap="onImageTap(index)"
        />
        <!-- 更多图片提示 -->
        <view v-if="diary.images.length > 3" class="memory-card__more-images">
          <text>+{{ diary.images.length - 3 }}</text>
        </view>
      </view>
      
      <!-- 位置信息 -->
      <view v-if="diary.location_name" class="memory-card__location">
        <text class="memory-card__location-icon">📍</text>
        <text class="memory-card__location-text">{{ diary.location_name }}</text>
      </view>
    </view>
    
    <!-- 
      卡片底部插槽
      后期可插入互动元素（点赞、评论等）
    -->
    <slot name="footer"></slot>
    
    <!-- 
      装饰层插槽
      后期可插入信纸边框、印章等装饰
    -->
    <slot name="decoration"></slot>
  </view>
</template>

<script>
/**
 * MemoryCard 组件逻辑层
 * 
 * 【设计要点】
 * 1. 数据驱动：所有展示内容来自 diary prop
 * 2. 主题可切换：通过 theme prop 控制外观
 * 3. 插槽预留：多个插槽位置供后期扩展
 */
export default {
  name: 'MemoryCard',
  
  props: {
    // 日记数据对象
    diary: {
      type: Object,
      required: true,
      default: () => ({
        _id: '',
        content: '',
        mood: 'calm',
        images: [],
        create_time: null,
        location_name: null
      })
    },
    
    // 是否显示时间标记
    showTime: {
      type: Boolean,
      default: true
    },
    
    // 主题风格
    // - default: 默认简洁风格
    // - paper: 信纸风格（预留）
    // - romantic: 浪漫风格（预留）
    theme: {
      type: String,
      default: 'default',
      validator: (value) => ['default', 'paper', 'romantic'].includes(value)
    },
    
    // 是否启用入场动画
    animated: {
      type: Boolean,
      default: false
    }
  },
  
  data() {
    return {
      // 心情配置映射
      moodConfig: {
        happy: { emoji: '😊', label: '开心', color: '#FFD93D' },
        emo: { emoji: '😔', label: '低落', color: '#6C7A89' },
        calm: { emoji: '😌', label: '平淡', color: '#DFE6E9' },
        expect: { emoji: '🥰', label: '期待', color: '#E056FD' }
      }
    }
  },
  
  computed: {
    /**
     * 格式化的时间显示
     */
    formattedTime() {
      if (!this.diary.create_time) return ''
      
      const date = new Date(this.diary.create_time)
      const year = date.getFullYear()
      const month = date.getMonth() + 1
      const day = date.getDate()
      const hour = String(date.getHours()).padStart(2, '0')
      const minute = String(date.getMinutes()).padStart(2, '0')
      
      return `${year}年${month}月${day}日 ${hour}:${minute}`
    },
    
    /**
     * 心情 Emoji
     */
    moodEmoji() {
      return this.moodConfig[this.diary.mood]?.emoji || '😌'
    },
    
    /**
     * 心情标签
     */
    moodLabel() {
      return this.moodConfig[this.diary.mood]?.label || '平淡'
    },
    
    /**
     * 心情颜色
     */
    moodColor() {
      return this.moodConfig[this.diary.mood]?.color || '#DFE6E9'
    },
    
    /**
     * 展示的图片（最多3张）
     */
    displayImages() {
      if (!this.diary.images) return []
      return this.diary.images.slice(0, 3)
    }
  },
  
  methods: {
    /**
     * 图片点击预览
     * @param {number} index - 图片索引
     */
    onImageTap(index) {
      if (!this.diary.images || this.diary.images.length === 0) return
      
      uni.previewImage({
        current: this.diary.images[index],
        urls: this.diary.images
      })
    }
  }
}
</script>

<style lang="scss" scoped>
/**
 * MemoryCard 样式
 * 
 * 【主题系统】
 * 通过 BEM 修饰符实现主题切换
 * 后期新增主题只需添加对应的样式规则
 */

// 卡片容器
.memory-card {
  position: relative;
  margin-bottom: $echo-spacing-lg;
  
  // ===== 默认主题 =====
  &--default {
    .memory-card__body {
      background-color: $echo-bg-card;
      border-radius: $echo-radius-lg;
      box-shadow: $echo-shadow-sm;
      padding: $echo-spacing-md;
    }
  }
  
  // ===== 信纸主题（预留） =====
  &--paper {
    .memory-card__body {
      background-color: #FFFEF0;
      background-image: linear-gradient(#E1E1E1 1px, transparent 1px);
      background-size: 100% 40rpx;
      border-radius: $echo-radius-md;
      padding: $echo-spacing-lg;
      border: 2rpx solid #E8E5D7;
      box-shadow: 4rpx 4rpx 8rpx rgba(0, 0, 0, 0.08);
    }
    
    .memory-card__text {
      font-family: 'Noto Serif SC', serif;
      line-height: 40rpx;  // 与背景线条对齐
    }
  }
  
  // ===== 浪漫主题（预留） =====
  &--romantic {
    .memory-card__body {
      background: linear-gradient(135deg, #FFF0F5 0%, #FFE4E8 100%);
      border-radius: $echo-radius-xl;
      padding: $echo-spacing-lg;
      border: 2rpx solid rgba(255, 107, 107, 0.2);
    }
  }
  
  // ===== 入场动画 =====
  &--animated {
    animation: cardFadeIn $echo-duration-slow ease-out;
  }
  
  // 时间标记
  &__time {
    display: flex;
    align-items: center;
    margin-bottom: $echo-spacing-sm;
    padding-left: $echo-spacing-sm;
  }
  
  &__time-dot {
    width: 16rpx;
    height: 16rpx;
    background-color: $echo-primary;
    border-radius: 50%;
    margin-right: $echo-spacing-sm;
    box-shadow: 0 0 0 4rpx rgba(var(--accent-color-rgb), 0.2);
  }
  
  &__time-text {
    font-size: $echo-font-sm;
    color: $echo-text-secondary;
  }
  
  // 卡片主体
  &__body {
    position: relative;
  }
  
  // 心情区域
  &__mood {
    display: flex;
    align-items: center;
    margin-bottom: $echo-spacing-sm;
  }
  
  &__mood-emoji {
    font-size: 48rpx;
    margin-right: $echo-spacing-xs;
  }
  
  &__mood-label {
    font-size: $echo-font-sm;
    color: $echo-text-secondary;
    padding: 4rpx 16rpx;
    background-color: $echo-bg-input;
    border-radius: $echo-radius-round;
  }
  
  // 内容区域
  &__content {
    margin-bottom: $echo-spacing-sm;
  }
  
  &__text {
    font-size: $echo-font-md;
    color: $echo-text-primary;
    line-height: 1.8;
    word-break: break-all;
  }
  
  // 图片区域
  &__images {
    display: flex;
    gap: $echo-spacing-sm;
    margin-top: $echo-spacing-sm;
  }
  
  &__image {
    width: 180rpx;
    height: 180rpx;
    border-radius: $echo-radius-md;
  }
  
  &__more-images {
    width: 180rpx;
    height: 180rpx;
    background-color: $echo-bg-mask;
    border-radius: $echo-radius-md;
    display: flex;
    align-items: center;
    justify-content: center;
    color: $echo-text-inverse;
    font-size: $echo-font-lg;
    font-weight: 600;
  }
  
  // 位置信息
  &__location {
    display: flex;
    align-items: center;
    margin-top: $echo-spacing-sm;
    padding-top: $echo-spacing-sm;
    border-top: 1rpx solid $echo-divider;
  }
  
  &__location-icon {
    font-size: $echo-font-sm;
    margin-right: $echo-spacing-xs;
  }
  
  &__location-text {
    font-size: $echo-font-sm;
    color: $echo-text-secondary;
  }
}

// 入场动画定义
@keyframes cardFadeIn {
  from {
    opacity: 0;
    transform: translateY(40rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
