<!--
  ========================================
  DiaryEditor 组件 - 日记发布器 (Treehole)
  ========================================
  
  【功能说明】
  1. 支持文本输入和图片上传
  2. 包含"是否公开"和"是否匿名"开关
  3. 提交时自动获取当前位置（需用户授权）
  
  【使用方式】
  <diary-editor @diary-published="onPublished" />
-->

<template>
  <!-- 日记编辑器容器 -->
  <view class="diary-editor">
    <!-- 文本输入区 -->
    <view class="diary-editor__input-area">
      <textarea
        class="diary-editor__textarea"
        v-model="content"
        placeholder="写下你的心事..."
        :placeholder-style="placeholderStyle"
        :maxlength="500"
        :show-confirm-bar="false"
      />
      <!-- 字数统计 -->
      <text class="diary-editor__word-count">{{ content.length }}/500</text>
    </view>
    
    <!-- 设置区域 -->
    <view class="diary-editor__settings">
      <!-- 心情选择行 -->
      <view class="diary-editor__row">
        <text class="diary-editor__row-label">心情</text>
        <view class="diary-editor__mood-select">
          <view 
            v-for="mood in moodOptions"
            :key="mood.value"
            class="diary-editor__mood-option"
            :class="{ 'diary-editor__mood-option--active': selectedMood === mood.value }"
            @tap="selectedMood = mood.value"
          >
            <text>{{ mood.emoji }}</text>
          </view>
        </view>
        <!-- 图片按钮 -->
        <view class="diary-editor__icon-btn" @tap="chooseImage">
          <text>🖼️</text>
          <text v-if="images.length > 0" class="diary-editor__badge">{{ images.length }}</text>
        </view>
      </view>
      
      <!-- 同步到广场提示（更明显） -->
      <view class="diary-editor__public-row" @tap="isPublic = !isPublic">
        <view class="diary-editor__public-info">
          <text class="diary-editor__public-icon">{{ isPublic ? '🌍' : '🔒' }}</text>
          <view class="diary-editor__public-text">
            <text class="diary-editor__public-title">{{ isPublic ? '公开到广场' : '仅自己可见' }}</text>
            <text class="diary-editor__public-desc">{{ isPublic ? '其他用户可以在广场看到这条日记' : '这条日记只有你自己能看到' }}</text>
          </view>
        </view>
        <view class="diary-editor__switch" :class="{ 'diary-editor__switch--on': isPublic }">
          <view class="diary-editor__switch-dot"></view>
        </view>
      </view>
      
      <!-- 定位选择 -->
      <view class="diary-editor__location-row">
        <text class="diary-editor__row-label">📍 位置</text>
        <view class="diary-editor__location-options">
          <view 
            class="diary-editor__location-tag"
            :class="{ 'diary-editor__location-tag--active': locationType === 'current' }"
            @tap="getCurrentLocation"
          >
            <text>{{ currentLocationName || '获取当前位置' }}</text>
          </view>
          <view 
            class="diary-editor__location-tag"
            :class="{ 'diary-editor__location-tag--active': locationType === 'custom' }"
            @tap="showLocationInput"
          >
            <text>{{ customLocation || '输入位置' }}</text>
          </view>
          <view 
            v-if="locationType"
            class="diary-editor__location-clear"
            @tap="clearLocation"
          >
            <text>×</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 提交按钮 -->
    <view 
      class="diary-editor__submit"
      :class="{ 'diary-editor__submit--disabled': isSubmitting }"
      @tap="submitDiary"
    >
      <text>{{ isSubmitting ? '发布中...' : (isPublic ? '发布到广场' : '保存日记') }}</text>
    </view>
  </view>
</template>

<script>
/**
 * DiaryEditor 组件逻辑层
 */
export default {
  name: 'DiaryEditor',
  
  data() {
    return {
      // 日记内容
      content: '',
      
      // 图片列表（本地路径）
      images: [],
      
      // 选中的心情
      selectedMood: 'calm',
      
      // 是否公开
      isPublic: false,
      
      // 是否匿名
      isAnonymous: false,
      
      // 位置信息
      location: null,
      
      // 定位类型: 'current' | 'custom' | null
      locationType: null,
      
      // 当前定位名称
      currentLocationName: '',
      
      // 自定义位置
      customLocation: '',
      
      // 提交状态
      isSubmitting: false,
      
      // 占位符样式
      placeholderStyle: 'color: #B2BEC3; font-size: 28rpx;',
      
      // 心情选项
      moodOptions: [
        { value: 'happy', emoji: '😊' },
        { value: 'emo', emoji: '😔' },
        { value: 'calm', emoji: '😌' },
        { value: 'expect', emoji: '🥰' }
      ]
    }
  },
  
  methods: {
    /**
     * 选择图片
     * 调用微信图片选择器
     */
    chooseImage() {
      const remainCount = 9 - this.images.length
      
      uni.chooseImage({
        count: remainCount,
        sizeType: ['compressed'],  // 压缩图片
        sourceType: ['album', 'camera'],
        success: (res) => {
          // 合并新选择的图片
          this.images = [...this.images, ...res.tempFilePaths]
        }
      })
    },
    
    /**
     * 移除图片
     * @param {number} index - 图片索引
     */
    removeImage(index) {
      this.images.splice(index, 1)
    },
    
    /**
     * 预览图片
     * @param {number} index - 当前图片索引
     */
    previewImage(index) {
      uni.previewImage({
        current: this.images[index],
        urls: this.images
      })
    },
    
    /**
     * 是否公开切换
     */
    onPublicChange(e) {
      this.isPublic = e.detail.value
      // 如果关闭公开，同时关闭匿名
      if (!this.isPublic) {
        this.isAnonymous = false
      }
    },
    
    /**
     * 是否匿名切换
     */
    onAnonymousChange(e) {
      this.isAnonymous = e.detail.value
    },
    
    /**
     * 获取当前位置
     */
    async getCurrentLocation() {
      // 如果已经是当前定位模式，不重复获取
      if (this.locationType === 'current' && this.currentLocationName) {
        return
      }
      
      try {
        uni.showLoading({ title: '获取位置中...' })
        
        // 请求位置权限
        await uni.authorize({
          scope: 'scope.userLocation'
        }).catch(() => null)
        
        // 获取位置信息
        const locationRes = await new Promise((resolve, reject) => {
          uni.getLocation({
            type: 'gcj02',
            success: resolve,
            fail: reject
          })
        })
        
        // 调用微信逆地理编码
        const reverseRes = await new Promise((resolve, reject) => {
          wx.chooseLocation ? 
            // 先尝试使用坐标
            resolve({ name: `位置 (${locationRes.latitude.toFixed(2)}, ${locationRes.longitude.toFixed(2)})` }) :
            resolve({ name: '当前位置' })
        })
        
        this.locationType = 'current'
        this.currentLocationName = reverseRes.name || '当前位置'
        this.customLocation = ''
        this.location = {
          name: this.currentLocationName,
          latitude: locationRes.latitude,
          longitude: locationRes.longitude
        }
        
        uni.hideLoading()
        
      } catch (error) {
        uni.hideLoading()
        console.error('[DiaryEditor] 获取位置失败:', error)
        
        uni.showToast({
          title: '获取位置失败',
          icon: 'none'
        })
      }
    },
    
    /**
     * 显示位置输入框
     */
    showLocationInput() {
      uni.showModal({
        title: '输入位置',
        editable: true,
        placeholderText: '如：北京市朝阳区',
        content: this.customLocation,
        success: (res) => {
          if (res.confirm && res.content) {
            this.locationType = 'custom'
            this.customLocation = res.content
            this.currentLocationName = ''
            this.location = {
              name: res.content,
              latitude: null,
              longitude: null
            }
          }
        }
      })
    },
    
    /**
     * 清除位置
     */
    clearLocation() {
      this.locationType = null
      this.currentLocationName = ''
      this.customLocation = ''
      this.location = null
    },
    
    /**
     * 提交日记
     */
    async submitDiary() {
      // 1. 检查登录状态
      const userInfo = uni.getStorageSync('userInfo')
      const isGuest = uni.getStorageSync('isGuest')
      
      if (!userInfo && isGuest) {
        // 游客模式，需要先登录
        uni.showModal({
          title: '提示',
          content: '发布日记需要先登录，是否使用微信一键登录？',
          confirmText: '登录',
          cancelText: '取消',
          success: (res) => {
            if (res.confirm) {
              this.doLogin()
            }
          }
        })
        return
      }
      
      // 防止重复提交
      if (this.isSubmitting) return
      
      // 内容校验（内容和图片至少有一个）
      if (!this.content.trim() && this.images.length === 0) {
        uni.showToast({
          title: '请输入内容或添加图片',
          icon: 'none'
        })
        return
      }
      
      this.isSubmitting = true
      
      try {
        // 上传图片到云存储
        const uploadedImages = await this.uploadImages()
        
        // 获取数据库引用
        const db = wx.cloud.database()
        
        // 构建日记数据
        const diaryData = {
          creator_id: '',             // 云开发自动填充 _openid
          content: this.content,
          mood: this.selectedMood,
          images: uploadedImages,     // 云存储 fileID 数组
          location: this.location,
          is_public: this.isPublic,
          is_anonymous: this.isAnonymous,
          create_time: new Date()
        }
        
        // 插入数据库
        const result = await db.collection('diaries').add({
          data: diaryData
        })
        
        console.log('[DiaryEditor] 日记发布成功:', result)
        
        // 显示成功提示
        uni.showToast({
          title: '发布成功',
          icon: 'success'
        })
        
        // 重置表单
        this.resetForm()
        
        // 触发事件通知父组件
        this.$emit('diary-published', {
          id: result._id,
          ...diaryData
        })
        
      } catch (error) {
        console.error('[DiaryEditor] 日记发布失败:', error)
        
        // 自动修复：如果提示集合不存在，尝试调用初始化云函数
        if (error.errMsg && (error.errMsg.includes('Collection not found') || error.errMsg.includes('-502005'))) {
          uni.showLoading({ title: '初始化数据库...' })
          try {
            await wx.cloud.callFunction({ name: 'initDB' })
            uni.hideLoading()
            
            // 初始化成功后重试一次
            uni.showToast({ title: '初始化完成，重试中', icon: 'none' })
            this.isSubmitting = false // 重置状态以便重试
            this.submitDiary() // 递归调用重试
            return
          } catch (initError) {
            console.error('[DiaryEditor] 自动初始化失败:', initError)
            uni.hideLoading()
          }
        }
        
        
        uni.showModal({
          title: '发布失败',
          content: '请检查网络或确保云函数已部署。\n错误信息: ' + (error.message || error.errMsg || JSON.stringify(error) || '未知错误'),
          showCancel: false
        })
        
      } finally {
        this.isSubmitting = false
      }
    },
    
    /**
     * 上传图片到云存储
     * @returns {Promise<string[]>} 上传后的 fileID 数组
     */
    async uploadImages() {
      if (this.images.length === 0) {
        return []
      }
      
      const uploadPromises = this.images.map((imagePath, index) => {
        // 生成云存储路径
        const cloudPath = `diary/${Date.now()}_${index}_${Math.random().toString(36).substr(2, 8)}.jpg`
        
        return wx.cloud.uploadFile({
          cloudPath: cloudPath,
          filePath: imagePath
        }).then(res => res.fileID)
      })
      
      return Promise.all(uploadPromises)
    },
    
    /**
     * 重置表单
     */
    resetForm() {
      this.content = ''
      this.images = []
      this.selectedMood = 'calm'
      this.isPublic = false
      this.isAnonymous = false
      this.location = null
      this.locationType = null
      this.currentLocationName = ''
      this.customLocation = ''
    },
    
    /**
     * 执行登录
     */
    doLogin() {
      // 模拟微信登录流程
      uni.showLoading({ title: '登录中...' })
      
      // 实际项目应调用 wx.login 获取 code，传给后端换取 openid
      setTimeout(() => {
        // 模拟登录成功，保存基本用户信息
        const userInfo = {
          nickname: '微信用户',
          avatarUrl: '', // 暂时留空，后续可以引导用户授权头像
          isLogin: true
        }
        
        uni.setStorageSync('userInfo', userInfo)
        uni.setStorageSync('isGuest', false) // 不再是游客
        
        uni.hideLoading()
        
        uni.showToast({
          title: '登录成功',
          icon: 'success'
        })
        
        // 登录成功后自动继续发布
        this.submitDiary()
        
      }, 1500)
    }
  }
}
</script>

<style lang="scss" scoped>
/**
 * DiaryEditor 样式
 */

.diary-editor {
  padding: $echo-spacing-sm;
  background-color: $echo-bg-card;
  border-radius: $echo-radius-lg;
  box-shadow: $echo-shadow-sm;
  
  // 文本输入区
  &__input-area {
    position: relative;
    margin-bottom: $echo-spacing-sm;
  }
  
  &__textarea {
    width: 100%;
    height: 120rpx;
    padding: $echo-spacing-sm;
    background-color: $echo-bg-input;
    border-radius: $echo-radius-md;
    font-size: $echo-font-md;
    color: $echo-text-primary;
    line-height: 1.5;
  }
  
  &__word-count {
    position: absolute;
    right: $echo-spacing-sm;
    bottom: $echo-spacing-xs;
    font-size: $echo-font-xs;
    color: $echo-text-placeholder;
  }
  
  // 设置区域
  &__settings {
    margin-bottom: $echo-spacing-sm;
  }
  
  // 通用行样式
  &__row {
    display: flex;
    align-items: center;
    padding: $echo-spacing-xs 0;
  }
  
  &__row-label {
    font-size: $echo-font-sm;
    color: $echo-text-secondary;
    margin-right: $echo-spacing-sm;
    flex-shrink: 0;
  }
  
  // 心情选择
  &__mood-select {
    display: flex;
    gap: $echo-spacing-xs;
    flex: 1;
  }
  
  &__mood-option {
    width: 48rpx;
    height: 48rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background-color: $echo-bg-input;
    font-size: 28rpx;
    transition: transform $echo-duration-fast;
    
    &--active {
      background-color: $echo-primary-light;
      transform: scale(1.15);
    }
  }
  
  // 图标按钮
  &__icon-btn {
    position: relative;
    width: 48rpx;
    height: 48rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background-color: $echo-bg-input;
    font-size: 24rpx;
    margin-left: $echo-spacing-xs;
  }
  
  &__badge {
    position: absolute;
    top: -6rpx;
    right: -6rpx;
    min-width: 24rpx;
    height: 24rpx;
    background-color: $echo-primary;
    color: $echo-text-inverse;
    font-size: 18rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  // 公开到广场提示（更明显）
  &__public-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: $echo-spacing-sm;
    margin: $echo-spacing-xs 0;
    background-color: $echo-bg-input;
    border-radius: $echo-radius-md;
  }
  
  &__public-info {
    display: flex;
    align-items: center;
  }
  
  &__public-icon {
    font-size: 40rpx;
    margin-right: $echo-spacing-sm;
  }
  
  &__public-text {
    display: flex;
    flex-direction: column;
  }
  
  &__public-title {
    font-size: $echo-font-md;
    font-weight: 600;
    color: $echo-text-primary;
  }
  
  &__public-desc {
    font-size: $echo-font-xs;
    color: $echo-text-secondary;
    margin-top: 4rpx;
  }
  
  // 开关样式
  &__switch {
    width: 88rpx;
    height: 48rpx;
    background-color: $echo-border-normal;
    border-radius: $echo-radius-round;
    position: relative;
    transition: background-color $echo-duration-fast;
    
    &--on {
      background-color: $echo-primary;
    }
  }
  
  &__switch-dot {
    position: absolute;
    top: 4rpx;
    left: 4rpx;
    width: 40rpx;
    height: 40rpx;
    background-color: white;
    border-radius: 50%;
    transition: left $echo-duration-fast;
    box-shadow: $echo-shadow-sm;
    
    .diary-editor__switch--on & {
      left: 44rpx;
    }
  }
  
  // 定位选择
  &__location-row {
    display: flex;
    align-items: center;
    padding: $echo-spacing-xs 0;
  }
  
  &__location-options {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: $echo-spacing-xs;
  }
  
  &__location-tag {
    padding: 8rpx 16rpx;
    background-color: $echo-bg-input;
    border-radius: $echo-radius-round;
    font-size: $echo-font-xs;
    color: $echo-text-secondary;
    
    &--active {
      background-color: $echo-primary-light;
      color: $echo-primary-dark;
    }
  }
  
  &__location-clear {
    width: 32rpx;
    height: 32rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: $echo-border-normal;
    border-radius: 50%;
    font-size: 20rpx;
    color: $echo-text-secondary;
  }
  
  // 提交按钮
  &__submit {
    width: 100%;
    height: 80rpx;
    background: linear-gradient(135deg, $echo-primary, $echo-primary-light);
    border-radius: $echo-radius-round;
    display: flex;
    align-items: center;
    justify-content: center;
    color: $echo-text-inverse;
    font-size: $echo-font-md;
    font-weight: 600;
    box-shadow: $echo-shadow-sm;
    
    &--disabled {
      opacity: 0.6;
    }
    
    &:active {
      opacity: 0.8;
    }
  }
}
</style>
