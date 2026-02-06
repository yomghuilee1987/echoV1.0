<!--
  ========================================
  MoodTracker 组件 - 心情胶囊
  ========================================
  
  【功能说明】
  轻量级心情选择器，用户点击即可快速记录当日心情
  
  【设计理念】
  1. 一键记录，无需输入文字
  2. 视觉化的心情表达（Emoji + 色块）
  3. 为后期热力图/曲线图预留接口
  
  【使用方式】
  <mood-tracker @mood-recorded="onMoodRecorded" />
-->

<template>
  <!-- 心情选择器容器 -->
  <view class="mood-tracker">
    <!-- 标题栏 -->
    <view class="mood-tracker__header">
      <text class="mood-tracker__title">今天心情如何？</text>
    </view>
    
    <!-- 心情选项列表 -->
    <view class="mood-tracker__options">
      <!-- 
        遍历心情选项
        每个选项包含: emoji、标签、颜色值、对应的数据库值
      -->
      <view 
        v-for="(mood, index) in moodOptions" 
        :key="mood.value"
        class="mood-tracker__item"
        :class="{ 'mood-tracker__item--active': selectedMood === mood.value }"
        :style="{ backgroundColor: mood.color }"
        @tap="selectMood(mood)"
      >
        <!-- 心情 Emoji -->
        <text class="mood-tracker__emoji">{{ mood.emoji }}</text>
        <!-- 心情标签 -->
        <text class="mood-tracker__label">{{ mood.label }}</text>
      </view>
    </view>
    
    <!-- 提交提示（选中后显示） -->
    <view v-if="isRecording" class="mood-tracker__loading">
      <text>记录中...</text>
    </view>
  </view>
</template>

<script>
/**
 * MoodTracker 组件逻辑层
 * 
 * 【数据流】
 * 1. 用户点击心情选项
 * 2. 调用云数据库插入一条日记记录
 * 3. 触发 mood-recorded 事件通知父组件
 */
export default {
  name: 'MoodTracker',
  
  data() {
    return {
      // 当前选中的心情（用于UI高亮）
      selectedMood: null,
      
      // 是否正在记录中（防止重复点击）
      isRecording: false,
      
      // 心情选项配置
      // 与数据库 diaries.mood 字段的枚举值对应
      moodOptions: [
        {
          value: 'happy',     // 数据库存储值
          emoji: '😊',        // 显示的 Emoji
          label: '开心',      // 中文标签
          color: '#FFD93D'    // 背景色（对应 $mood-happy）
        },
        {
          value: 'emo',
          emoji: '😔',
          label: '低落',
          color: '#6C7A89'    // 对应 $mood-emo
        },
        {
          value: 'calm',
          emoji: '😌',
          label: '平淡',
          color: '#DFE6E9'    // 对应 $mood-calm
        },
        {
          value: 'expect',
          emoji: '🥰',
          label: '期待',
          color: '#E056FD'    // 对应 $mood-expect
        }
      ]
    }
  },
  
  methods: {
    /**
     * 选择心情并记录到数据库
     * @param {Object} mood - 心情对象 { value, emoji, label, color }
     */
    async selectMood(mood) {
      // 防止重复点击
      if (this.isRecording) {
        return
      }
      
      // 更新UI状态
      this.selectedMood = mood.value
      this.isRecording = true
      
      try {
        // 获取数据库引用
        const db = wx.cloud.database()
        
        // 向 diaries 集合插入心情记录
        // content 为空，仅记录 mood
        const result = await db.collection('diaries').add({
          data: {
            creator_id: '',           // 云开发会自动填充 _openid
            content: '',              // 心情胶囊不需要文字内容
            mood: mood.value,         // 心情枚举值
            images: [],               // 无图片
            location: null,           // 无位置信息
            is_public: false,         // 心情记录默认私密
            is_anonymous: false,      // 不涉及匿名
            create_time: new Date()   // 创建时间
          }
        })
        
        console.log('[MoodTracker] 心情记录成功:', result)
        
        // 显示成功提示
        uni.showToast({
          title: `记录了「${mood.label}」`,
          icon: 'success',
          duration: 1500
        })
        
        // 触发事件，通知父组件刷新数据
        this.$emit('mood-recorded', {
          mood: mood.value,
          recordId: result._id,
          timestamp: new Date()
        })
        
      } catch (error) {
        console.error('[MoodTracker] 心情记录失败:', error)
        
        uni.showToast({
          title: '记录失败，请重试',
          icon: 'none'
        })
        
        // 重置选中状态
        this.selectedMood = null
        
      } finally {
        // 恢复可点击状态
        this.isRecording = false
      }
    }
  }
}
</script>

<style lang="scss" scoped>
/**
 * MoodTracker 样式
 * 
 * 【设计规范】
 * 1. 使用 SCSS 变量，禁止硬编码
 * 2. 采用 BEM 命名规范
 * 3. 响应式适配
 */

// 容器样式
.mood-tracker {
  padding: $echo-spacing-md;
  background-color: $echo-bg-card;
  border-radius: $echo-radius-lg;
  box-shadow: $echo-shadow-sm;
  margin-bottom: $echo-spacing-md;
  
  // 标题栏
  &__header {
    margin-bottom: $echo-spacing-sm;
  }
  
  &__title {
    font-size: $echo-font-lg;
    color: $echo-text-primary;
    font-weight: 600;
  }
  
  // 心情选项容器 - Flex 布局
  &__options {
    display: flex;
    justify-content: space-between;
    gap: $echo-spacing-sm;
  }
  
  // 单个心情选项
  &__item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: $echo-spacing-md $echo-spacing-sm;
    border-radius: $echo-radius-md;
    transition: transform $echo-duration-fast, box-shadow $echo-duration-fast;
    
    // 点击效果
    &:active {
      transform: scale(0.95);
    }
    
    // 选中状态
    &--active {
      box-shadow: $echo-shadow-md;
      transform: scale(1.05);
    }
  }
  
  // Emoji 样式
  &__emoji {
    font-size: 48rpx;
    margin-bottom: $echo-spacing-xs;
  }
  
  // 标签样式
  &__label {
    font-size: $echo-font-sm;
    color: $echo-text-primary;
  }
  
  // 加载提示
  &__loading {
    text-align: center;
    margin-top: $echo-spacing-sm;
    color: $echo-text-secondary;
    font-size: $echo-font-sm;
  }
}
</style>
