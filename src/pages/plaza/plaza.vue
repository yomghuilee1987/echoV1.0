<!--
  ========================================
  广场页面 - Echo (回响)
  ========================================
  
  【页面功能】
  展示所有公开发布的日记，用户可浏览他人心情
  
  【设计理念】
  卡片流式布局，每张卡片展示：心情+内容+时间
-->

<template>
  <!-- 页面容器 -->
  <view class="page-plaza">
    <!-- 顶部筛选栏 -->
    <view class="plaza-filter">
      <view 
        v-for="filter in filterOptions"
        :key="filter.value"
        class="plaza-filter__item"
        :class="{ 'plaza-filter__item--active': currentFilter === filter.value }"
        @tap="currentFilter = filter.value"
      >
        <text>{{ filter.label }}</text>
      </view>
    </view>
    
    <!-- 日记列表 -->
    <scroll-view 
      class="plaza-list"
      scroll-y
      @scrolltolower="loadMore"
    >
      <!-- 加载中 -->
      <view v-if="loading && diaries.length === 0" class="plaza-loading">
        <text>加载中...</text>
      </view>
      
      <!-- 空状态 -->
      <view v-else-if="diaries.length === 0" class="plaza-empty">
        <text class="plaza-empty__emoji">📝</text>
        <text class="plaza-empty__text">广场还没有日记</text>
        <text class="plaza-empty__hint">成为第一个分享心情的人吧~</text>
      </view>
      
      <!-- 日记卡片列表 -->
      <view v-else class="plaza-cards">
        <view 
          v-for="diary in diaries"
          :key="diary._id"
          class="diary-card"
          :style="{ borderLeftColor: getMoodColor(diary.mood) }"
        >
          <!-- 卡片头部：心情 + 时间 -->
          <view class="diary-card__header">
            <text class="diary-card__mood">{{ getMoodEmoji(diary.mood) }}</text>
            <text class="diary-card__time">{{ formatTime(diary.create_time) }}</text>
          </view>
          
          <!-- 日记内容 -->
          <view class="diary-card__content">
            <text>{{ diary.content || '（仅记录心情）' }}</text>
          </view>
          
          <!-- 卡片底部：匿名标识 + 位置 -->
          <view class="diary-card__footer">
            <text v-if="diary.is_anonymous" class="diary-card__anonymous">匿名</text>
            <text v-if="diary.location" class="diary-card__location">📍 {{ diary.location.name }}</text>
          </view>
        </view>
      </view>
      
      <!-- 加载更多 -->
      <view v-if="loading && diaries.length > 0" class="plaza-loading-more">
        <text>加载更多...</text>
      </view>
      
      <!-- 没有更多了 -->
      <view v-if="noMore && diaries.length > 0" class="plaza-no-more">
        <text>— 没有更多了 —</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
/**
 * 广场页面逻辑层
 * 
 * 【数据获取】
 * 从云数据库 diaries 集合查询 is_public = true 的日记
 */
export default {
  data() {
    return {
      // 当前筛选条件
      currentFilter: 'all',
      
      // 筛选选项
      filterOptions: [
        { value: 'all', label: '全部' },
        { value: 'happy', label: '😊 开心' },
        { value: 'emo', label: '😔 低落' },
        { value: 'calm', label: '😌 平淡' },
        { value: 'expect', label: '🥰 期待' }
      ],
      
      // 日记列表
      diaries: [],
      
      // 加载状态
      loading: false,
      
      // 是否还有更多
      noMore: false,
      
      // 分页参数
      page: 0,
      pageSize: 20,
      
      // 心情配置
      moodConfig: {
        happy: { emoji: '😊', color: '#FFD93D' },
        emo: { emoji: '😔', color: '#6C7A89' },
        calm: { emoji: '😌', color: '#DFE6E9' },
        expect: { emoji: '🥰', color: '#E056FD' }
      }
    }
  },
  
  watch: {
    // 筛选条件变化时重新加载
    currentFilter() {
      this.diaries = []
      this.page = 0
      this.noMore = false
      this.loadDiaries()
    }
  },
  
  onLoad() {
    this.loadDiaries()
  },
  
  // 下拉刷新
  onPullDownRefresh() {
    this.diaries = []
    this.page = 0
    this.noMore = false
    this.loadDiaries().finally(() => {
      uni.stopPullDownRefresh()
    })
  },
  
  methods: {
    /**
     * 加载日记列表
     */
    async loadDiaries() {
      if (this.loading || this.noMore) return
      
      this.loading = true
      
      try {
        const db = wx.cloud.database()
        const _ = db.command
        
        // 构建查询条件
        const where = {
          is_public: true
        }
        
        // 心情筛选
        if (this.currentFilter !== 'all') {
          where.mood = this.currentFilter
        }
        
        // 查询数据
        const result = await db.collection('diaries')
          .where(where)
          .orderBy('create_time', 'desc')
          .skip(this.page * this.pageSize)
          .limit(this.pageSize)
          .get()
        
        // 追加数据
        this.diaries = [...this.diaries, ...result.data]
        this.page++
        
        // 判断是否还有更多
        if (result.data.length < this.pageSize) {
          this.noMore = true
        }
        
        console.log('[Plaza] 加载日记成功:', result.data.length)
        
      } catch (error) {
        console.error('[Plaza] 加载日记失败:', error)
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 加载更多
     */
    loadMore() {
      this.loadDiaries()
    },
    
    /**
     * 获取心情 Emoji
     */
    getMoodEmoji(mood) {
      return this.moodConfig[mood]?.emoji || '😌'
    },
    
    /**
     * 获取心情颜色
     */
    getMoodColor(mood) {
      return this.moodConfig[mood]?.color || '#DFE6E9'
    },
    
    /**
     * 格式化时间
     */
    formatTime(time) {
      if (!time) return ''
      
      const date = new Date(time)
      const now = new Date()
      const diff = now - date
      
      // 一分钟内
      if (diff < 60 * 1000) {
        return '刚刚'
      }
      
      // 一小时内
      if (diff < 60 * 60 * 1000) {
        return Math.floor(diff / (60 * 1000)) + '分钟前'
      }
      
      // 一天内
      if (diff < 24 * 60 * 60 * 1000) {
        return Math.floor(diff / (60 * 60 * 1000)) + '小时前'
      }
      
      // 超过一天显示日期
      const month = date.getMonth() + 1
      const day = date.getDate()
      return `${month}月${day}日`
    }
  }
}
</script>

<style lang="scss" scoped>
/**
 * 广场页面样式
 */

.page-plaza {
  min-height: 100vh;
  background-color: $color-bg-page;
  display: flex;
  flex-direction: column;
}

// 筛选栏
.plaza-filter {
  display: flex;
  padding: $spacing-sm;
  background-color: $color-bg-card;
  border-bottom: 1rpx solid $color-divider;
  overflow-x: auto;
  white-space: nowrap;
  
  &__item {
    padding: $spacing-xs $spacing-sm;
    margin-right: $spacing-xs;
    font-size: $font-size-sm;
    color: $color-text-secondary;
    background-color: $color-bg-input;
    border-radius: $radius-round;
    flex-shrink: 0;
    
    &--active {
      background-color: $color-primary;
      color: $color-text-inverse;
    }
  }
}

// 日记列表
.plaza-list {
  flex: 1;
  padding: $spacing-sm;
}

// 加载状态
.plaza-loading,
.plaza-loading-more {
  text-align: center;
  padding: $spacing-lg;
  color: $color-text-secondary;
  font-size: $font-size-sm;
}

// 没有更多
.plaza-no-more {
  text-align: center;
  padding: $spacing-md;
  color: $color-text-placeholder;
  font-size: $font-size-xs;
}

// 空状态
.plaza-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: $spacing-xl * 2;
  
  &__emoji {
    font-size: 96rpx;
    margin-bottom: $spacing-md;
  }
  
  &__text {
    font-size: $font-size-lg;
    color: $color-text-primary;
    margin-bottom: $spacing-xs;
  }
  
  &__hint {
    font-size: $font-size-sm;
    color: $color-text-secondary;
  }
}

// 日记卡片容器
.plaza-cards {
  display: flex;
  flex-direction: column;
  gap: $spacing-sm;
}

// 日记卡片
.diary-card {
  background-color: $color-bg-card;
  border-radius: $radius-lg;
  padding: $spacing-md;
  box-shadow: $shadow-sm;
  border-left: 6rpx solid $color-mood-calm;
  
  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: $spacing-xs;
  }
  
  &__mood {
    font-size: 40rpx;
  }
  
  &__time {
    font-size: $font-size-xs;
    color: $color-text-placeholder;
  }
  
  &__content {
    font-size: $font-size-md;
    color: $color-text-primary;
    line-height: 1.6;
    margin-bottom: $spacing-sm;
    
    // 限制显示行数
    display: -webkit-box;
    -webkit-line-clamp: 4;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  
  &__footer {
    display: flex;
    gap: $spacing-sm;
    font-size: $font-size-xs;
    color: $color-text-secondary;
  }
  
  &__anonymous {
    background-color: $color-bg-input;
    padding: 4rpx 12rpx;
    border-radius: $radius-sm;
  }
  
  &__location {
    color: $color-text-placeholder;
  }
}
</style>
