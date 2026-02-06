<!--
  ========================================
  MoodChart 组件 - 7天心情可视化
  ========================================
  
  【功能说明】
  展示用户最近7天的心情记录
  当前版本使用 Flex 布局的彩色方块
  
  【预留接口】
  后期可替换为:
  - 热力图 (Heatmap)
  - 曲线图 (Line Chart)
  - 日历视图 (Calendar View)
  
  【使用方式】
  <mood-chart :days="7" />
-->

<template>
  <!-- 心情图表容器 -->
  <view class="mood-chart">
    <!-- 标题栏 -->
    <view class="mood-chart__header">
      <text class="mood-chart__title">最近 {{ days }} 天心情</text>
      <!-- 预留：切换图表类型的按钮 -->
      <slot name="chart-toggle"></slot>
    </view>
    
    <!-- 心情色块展示区 -->
    <view class="mood-chart__content">
      <!-- 加载状态 -->
      <view v-if="loading" class="mood-chart__loading">
        <text>加载中...</text>
      </view>
      
      <!-- 无数据状态 -->
      <view v-else-if="moodData.length === 0" class="mood-chart__empty">
        <text>还没有心情记录哦~</text>
      </view>
      
      <!-- 心情数据展示 - 当前版本: Flex 色块 -->
      <view v-else class="mood-chart__grid">
        <!--
          遍历每天的心情数据
          每个色块代表一天，颜色对应当天的主要心情
        -->
        <view 
          v-for="(item, index) in moodData" 
          :key="index"
          class="mood-chart__day"
          :style="{ backgroundColor: getMoodColor(item.mood) }"
          @tap="onDayTap(item)"
        >
          <!-- 日期标签 -->
          <text class="mood-chart__date">{{ item.dateLabel }}</text>
          <!-- 心情 Emoji（可选显示） -->
          <text v-if="showEmoji" class="mood-chart__emoji">{{ getMoodEmoji(item.mood) }}</text>
        </view>
      </view>
    </view>
    
    <!-- 
      预留插槽: 详细图表区域
      后期可在此处插入 ECharts、uCharts 等图表库渲染的复杂图表
    -->
    <slot name="advanced-chart"></slot>
    
    <!-- 图例已隐藏以节省空间 -->
  </view>
</template>

<script>
/**
 * MoodChart 组件逻辑层
 * 
 * 【数据获取】
 * 从云数据库 diaries 集合查询最近 N 天的心情记录
 * 按日期分组，取每天记录最多的心情作为当天主要心情
 */
export default {
  name: 'MoodChart',
  
  props: {
    // 展示的天数，默认7天
    days: {
      type: Number,
      default: 7
    },
    // 是否显示 Emoji
    showEmoji: {
      type: Boolean,
      default: true
    }
  },
  
  data() {
    return {
      // 加载状态
      loading: true,
      
      // 心情数据数组
      // 格式: [{ date: Date, dateLabel: '周一', mood: 'happy' }, ...]
      moodData: [],
      
      // 图例配置
      legendItems: [
        { value: 'happy', label: '开心', color: '#FFD93D' },
        { value: 'emo', label: '低落', color: '#6C7A89' },
        { value: 'calm', label: '平淡', color: '#DFE6E9' },
        { value: 'expect', label: '期待', color: '#E056FD' },
        { value: 'none', label: '无记录', color: '#F1F3F4' }
      ],
      
      // 心情颜色映射表
      moodColorMap: {
        happy: '#FFD93D',
        emo: '#6C7A89',
        calm: '#DFE6E9',
        expect: '#E056FD',
        none: '#F1F3F4'
      },
      
      // 心情 Emoji 映射表
      moodEmojiMap: {
        happy: '😊',
        emo: '😔',
        calm: '😌',
        expect: '🥰',
        none: '·'
      }
    }
  },
  
  mounted() {
    // 组件挂载后加载数据
    this.loadMoodData()
  },
  
  methods: {
    /**
     * 加载心情数据
     * 查询最近 N 天的日记记录，按日期分组
     */
    async loadMoodData() {
      this.loading = true
      
      try {
        const db = wx.cloud.database()
        const _ = db.command
        
        // 计算日期范围
        const today = new Date()
        const startDate = new Date()
        startDate.setDate(today.getDate() - this.days + 1)
        startDate.setHours(0, 0, 0, 0)
        
        // 查询指定日期范围内的日记记录
        const result = await db.collection('diaries')
          .where({
            create_time: _.gte(startDate),
            mood: _.neq('')  // 只查询有心情记录的
          })
          .orderBy('create_time', 'desc')
          .limit(100)  // 限制查询数量
          .get()
        
        // 按日期分组处理数据
        this.moodData = this.processMoodData(result.data)
        
        console.log('[MoodChart] 数据加载完成:', this.moodData)
        
      } catch (error) {
        console.error('[MoodChart] 数据加载失败:', error)
        
        // 错误时显示空数据占位
        this.moodData = this.generateEmptyDays()
        
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 处理心情数据，按日期分组
     * @param {Array} records - 数据库查询结果
     * @returns {Array} 处理后的每日心情数据
     */
    processMoodData(records) {
      // 生成最近 N 天的日期列表
      const daysList = this.generateEmptyDays()
      
      // 按日期分组统计心情
      const moodByDate = {}
      
      records.forEach(record => {
        // 获取日期字符串 (YYYY-MM-DD)
        const dateKey = this.formatDateKey(new Date(record.create_time))
        
        if (!moodByDate[dateKey]) {
          moodByDate[dateKey] = {}
        }
        
        // 统计每种心情的出现次数
        const mood = record.mood || 'none'
        moodByDate[dateKey][mood] = (moodByDate[dateKey][mood] || 0) + 1
      })
      
      // 为每天选取出现次数最多的心情
      daysList.forEach(day => {
        const dateKey = this.formatDateKey(day.date)
        const moodCounts = moodByDate[dateKey]
        
        if (moodCounts) {
          // 找出出现次数最多的心情
          let maxMood = 'none'
          let maxCount = 0
          
          Object.keys(moodCounts).forEach(mood => {
            if (moodCounts[mood] > maxCount) {
              maxCount = moodCounts[mood]
              maxMood = mood
            }
          })
          
          day.mood = maxMood
        }
      })
      
      return daysList
    },
    
    /**
     * 生成空的日期列表（用于占位显示）
     * @returns {Array} 最近 N 天的日期数组
     */
    generateEmptyDays() {
      const days = []
      const weekLabels = ['日', '一', '二', '三', '四', '五', '六']
      
      for (let i = this.days - 1; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        date.setHours(0, 0, 0, 0)
        
        days.push({
          date: date,
          dateLabel: weekLabels[date.getDay()],  // 星期几
          mood: 'none'  // 默认无心情
        })
      }
      
      return days
    },
    
    /**
     * 格式化日期为字符串 (YYYY-MM-DD)
     * @param {Date} date - 日期对象
     * @returns {string} 格式化后的日期字符串
     */
    formatDateKey(date) {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    },
    
    /**
     * 根据心情值获取对应颜色
     * @param {string} mood - 心情值
     * @returns {string} 颜色值
     */
    getMoodColor(mood) {
      return this.moodColorMap[mood] || this.moodColorMap.none
    },
    
    /**
     * 根据心情值获取对应 Emoji
     * @param {string} mood - 心情值
     * @returns {string} Emoji 字符
     */
    getMoodEmoji(mood) {
      return this.moodEmojiMap[mood] || this.moodEmojiMap.none
    },
    
    /**
     * 点击某天的事件处理
     * @param {Object} item - 当天的心情数据
     */
    onDayTap(item) {
      // 触发事件，通知父组件
      this.$emit('day-tap', item)
    },
    
    /**
     * 外部调用的刷新方法
     * 【预留接口】供父组件在新增心情后调用刷新
     */
    refresh() {
      this.loadMoodData()
    }
  }
}
</script>

<style lang="scss" scoped>
/**
 * MoodChart 样式
 */

.mood-chart {
  padding: $echo-spacing-sm;
  background-color: $echo-bg-card;
  border-radius: $echo-radius-lg;
  box-shadow: $echo-shadow-sm;
  margin-bottom: $echo-spacing-sm;
  
  // 标题栏
  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: $echo-spacing-xs;
  }
  
  &__title {
    font-size: $echo-font-lg;
    color: $echo-text-primary;
    font-weight: 600;
  }
  
  // 内容区
  &__content {
    min-height: 70rpx;
  }
  
  // 加载和空状态
  &__loading,
  &__empty {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 120rpx;
    color: $echo-text-secondary;
    font-size: $echo-font-md;
  }
  
  // 心情网格 - Flex 布局
  &__grid {
    display: flex;
    justify-content: space-between;
    gap: $echo-spacing-xs;
  }
  
  // 单日色块
  &__day {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: $echo-spacing-xs;
    border-radius: $echo-radius-sm;
    min-height: 70rpx;
    transition: transform $echo-duration-fast;
    
    &:active {
      transform: scale(0.95);
    }
  }
  
  &__date {
    font-size: $echo-font-xs;
    color: $echo-text-primary;
    margin-bottom: $echo-spacing-xs;
  }
  
  &__emoji {
    font-size: 36rpx;
  }
  
  // 图例
  &__legend {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: $echo-spacing-md;
    margin-top: $echo-spacing-md;
    padding-top: $echo-spacing-sm;
    border-top: 1rpx solid $echo-divider;
  }
  
  &__legend-item {
    display: flex;
    align-items: center;
    gap: $echo-spacing-xs;
  }
  
  &__legend-color {
    width: 24rpx;
    height: 24rpx;
    border-radius: $echo-radius-sm;
  }
  
  &__legend-label {
    font-size: $echo-font-xs;
    color: $echo-text-secondary;
  }
}
</style>
