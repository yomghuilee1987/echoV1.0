<!--
  ========================================
  日记列表页
  ========================================
-->

<template>
  <view class="page-diary-list">
    <view v-if="loading" class="loading">
      <text>加载中...</text>
    </view>
    
    <view v-else-if="diaries.length === 0" class="empty">
      <text class="empty-icon">📝</text>
      <text class="empty-text">还没有日记，去记录心情吧~</text>
    </view>
    
    <view v-else class="diary-list">
      <view 
        v-for="diary in diaries" 
        :key="diary._id"
        class="diary-item"
      >
        <view class="diary-header">
          <text class="diary-mood">{{ getMoodEmoji(diary.mood) }}</text>
          <text class="diary-time">{{ formatTime(diary.create_time) }}</text>
        </view>
        <text v-if="diary.content" class="diary-content">{{ diary.content }}</text>
        <view v-if="diary.images && diary.images.length" class="diary-images">
          <image 
            v-for="(img, idx) in diary.images" 
            :key="idx"
            :src="img"
            mode="aspectFill"
            class="diary-image"
          />
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      loading: true,
      diaries: []
    }
  },
  
  onLoad() {
    this.loadDiaries()
  },
  
  methods: {
    async loadDiaries() {
      try {
        const db = wx.cloud.database()
        const result = await db.collection('diaries')
          .orderBy('create_time', 'desc')
          .limit(20)
          .get()
        
        this.diaries = result.data
      } catch (error) {
        console.error('[DiaryList] 加载失败:', error)
      } finally {
        this.loading = false
      }
    },
    
    getMoodEmoji(mood) {
      const map = { happy: '😊', emo: '😔', calm: '😌', expect: '🥰' }
      return map[mood] || '😌'
    },
    
    formatTime(time) {
      const date = new Date(time)
      return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
    }
  }
}
</script>

<style lang="scss" scoped>
.page-diary-list {
  min-height: 100vh;
  padding: $echo-spacing-md;
  background-color: $echo-bg-page;
}

.loading, .empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: $echo-spacing-xl;
}

.empty-icon {
  font-size: 80rpx;
  margin-bottom: $echo-spacing-md;
}

.empty-text {
  color: $echo-text-secondary;
}

.diary-item {
  background-color: $echo-bg-card;
  border-radius: $echo-radius-lg;
  padding: $echo-spacing-md;
  margin-bottom: $echo-spacing-md;
  box-shadow: $echo-shadow-sm;
}

.diary-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: $echo-spacing-sm;
}

.diary-mood {
  font-size: 40rpx;
}

.diary-time {
  font-size: $echo-font-sm;
  color: $echo-text-secondary;
}

.diary-content {
  font-size: $echo-font-md;
  color: $echo-text-primary;
  line-height: 1.6;
}

.diary-images {
  display: flex;
  flex-wrap: wrap;
  gap: $echo-spacing-sm;
  margin-top: $echo-spacing-sm;
}

.diary-image {
  width: 200rpx;
  height: 200rpx;
  border-radius: $echo-radius-md;
}
</style>
