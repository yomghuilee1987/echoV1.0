<!--
  ========================================
  个人中心页
  ========================================
  
  【功能说明】
  1. 显示用户信息（头像、昵称）
  2. 支持修改头像和昵称
  3. 绑定手机号入口
  4. 查看匹配状态
-->

<template>
  <view class="page-profile">
    <!-- 用户信息卡片 -->
    <view class="profile-card">
      <!-- 头像（可点击修改） -->
      <view class="avatar" @tap="changeAvatar">
        <image 
          v-if="userInfo.avatarUrl" 
          :src="userInfo.avatarUrl" 
          class="avatar-image"
          mode="aspectFill"
        />
        <text v-else class="avatar-emoji">{{ userInfo.avatarEmoji || '😊' }}</text>
        <view class="avatar-edit">
          <text>📷</text>
        </view>
      </view>
      
      <!-- 用户信息 -->
      <view class="user-info">
        <view class="nickname-row" @tap="changeNickname">
          <text class="nickname">{{ userInfo.nickname || 'Echo 用户' }}</text>
          <text class="edit-icon">✏️</text>
        </view>
        <text class="status">{{ statusText }}</text>
      </view>
    </view>
    
    <!-- 功能菜单 -->
    <view class="menu-list">

      

      
      <view class="menu-item" @tap="goToMatch">
        <text class="menu-icon">💕</text>
        <text class="menu-text">寻找回响</text>
        <text class="menu-arrow">›</text>
      </view>
      
      <view class="menu-item" @tap="goToDiaryList">
        <text class="menu-icon">📝</text>
        <text class="menu-text">我的日记</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>
    
    <!-- 选择头像类型弹窗 -->
    <view v-if="showAvatarPicker" class="modal-mask" @tap="showAvatarPicker = false">
      <view class="modal-content" @tap.stop>
        <text class="modal-title">选择头像</text>
        
        <!-- Emoji 头像选择 -->
        <view class="emoji-picker">
          <view 
            v-for="emoji in avatarEmojis"
            :key="emoji"
            class="emoji-option"
            :class="{ 'emoji-option--active': userInfo.avatarEmoji === emoji }"
            @tap="selectEmoji(emoji)"
          >
            <text>{{ emoji }}</text>
          </view>
        </view>
        
        <!-- 或上传图片 -->
        <view class="divider">
          <text>或</text>
        </view>
        
        <view class="upload-btn" @tap="uploadAvatar">
          <text>从相册选择照片</text>
        </view>
        
        <view class="cancel-btn" @tap="showAvatarPicker = false">
          <text>取消</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
// 导入 AppRouter 路由封装类（禁止直接使用 uni.navigateTo）
import { AppRouter, ROUTES } from '@/common/AppRouter.js'

export default {
  data() {
    return {
      // 用户信息
      userInfo: {
        nickname: '',
        avatarUrl: '',
        avatarEmoji: '😊'
      },
      
      // 用户状态
      userStatus: 0,  // 0=单身, 1=等待中, 2=匹配成功
      
      // 显示头像选择器
      showAvatarPicker: false,
      
      // 可选的 Emoji 头像
      avatarEmojis: ['😊', '😎', '🥰', '😇', '🤗', '😴', '🐱', '🐶', '🦊', '🐰', '🐻', '🐼']
    }
  },
  
  computed: {
    statusText() {
      const map = {
        0: '还未开始寻找',
        1: '等待回响中...',
        2: '已找到回响 💕'
      }
      return map[this.userStatus]
    }
  },
  
  onLoad() {
    this.loadUserInfo()
  },
  
  methods: {
    /**
     * 加载用户信息
     */
    loadUserInfo() {
      const savedInfo = uni.getStorageSync('userInfo')
      if (savedInfo) {
        this.userInfo = { ...this.userInfo, ...savedInfo }
      }
    },
    
    /**
     * 保存用户信息
     */
    saveUserInfo() {
      uni.setStorageSync('userInfo', this.userInfo)
    },
    
    /**
     * 修改头像
     */
    changeAvatar() {
      this.showAvatarPicker = true
    },
    
    /**
     * 选择 Emoji 头像
     */
    selectEmoji(emoji) {
      this.userInfo.avatarEmoji = emoji
      this.userInfo.avatarUrl = ''  // 清除图片头像
      this.saveUserInfo()
      this.showAvatarPicker = false
      
      uni.showToast({
        title: '头像已更新',
        icon: 'success'
      })
    },
    
    /**
     * 上传图片头像
     */
    uploadAvatar() {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          const tempFilePath = res.tempFilePaths[0]
          
          // 如果有云开发，上传到云存储
          if (wx.cloud) {
            uni.showLoading({ title: '上传中...' })
            
            const cloudPath = `avatars/${Date.now()}_${Math.random().toString(36).substr(2, 8)}.jpg`
            
            wx.cloud.uploadFile({
              cloudPath: cloudPath,
              filePath: tempFilePath,
              success: (uploadRes) => {
                this.userInfo.avatarUrl = uploadRes.fileID
                this.userInfo.avatarEmoji = ''
                this.saveUserInfo()
                
                uni.hideLoading()
                uni.showToast({
                  title: '头像已更新',
                  icon: 'success'
                })
              },
              fail: () => {
                uni.hideLoading()
                // 上传失败，使用本地路径
                this.userInfo.avatarUrl = tempFilePath
                this.userInfo.avatarEmoji = ''
                this.saveUserInfo()
              }
            })
          } else {
            // 无云开发，使用本地路径
            this.userInfo.avatarUrl = tempFilePath
            this.userInfo.avatarEmoji = ''
            this.saveUserInfo()
            
            uni.showToast({
              title: '头像已更新',
              icon: 'success'
            })
          }
          
          this.showAvatarPicker = false
        }
      })
    },
    
    /**
     * 修改昵称
     */
    changeNickname() {
      uni.showModal({
        title: '修改昵称',
        editable: true,
        placeholderText: '请输入新昵称',
        content: this.userInfo.nickname,
        success: (res) => {
          if (res.confirm && res.content) {
            const newNickname = res.content.trim()
            if (newNickname.length > 12) {
              uni.showToast({
                title: '昵称最多12个字符',
                icon: 'none'
              })
              return
            }
            
            this.userInfo.nickname = newNickname
            this.saveUserInfo()
            
            uni.showToast({
              title: '昵称已更新',
              icon: 'success'
            })
          }
        }
      })
    },
    
    /**
     * 绑定手机号
     */
    bindPhone() {
      uni.showToast({
        title: '功能开发中',
        icon: 'none'
      })
    },
    
    goToMatch() {
      AppRouter.push(ROUTES.MATCH_INPUT)
    },
    
    goToDiaryList() {
      AppRouter.push(ROUTES.DIARY_LIST)
    }
  }
}
</script>

<style lang="scss" scoped>
.page-profile {
  min-height: 100vh;
  padding: $echo-spacing-md;
  background-color: $echo-bg-page;
}

.profile-card {
  display: flex;
  align-items: center;
  padding: $echo-spacing-lg;
  background-color: $echo-bg-card;
  border-radius: $echo-radius-lg;
  box-shadow: $echo-shadow-sm;
  margin-bottom: $echo-spacing-lg;
}

.avatar {
  position: relative;
  width: 120rpx;
  height: 120rpx;
  background: linear-gradient(135deg, $echo-primary, $echo-secondary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: $echo-spacing-md;
  overflow: hidden;
}

.avatar-image {
  width: 100%;
  height: 100%;
}

.avatar-emoji {
  font-size: 60rpx;
}

.avatar-edit {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 36rpx;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  
  text {
    font-size: 20rpx;
  }
}

.user-info {
  flex: 1;
}

.nickname-row {
  display: flex;
  align-items: center;
}

.nickname {
  font-size: $echo-font-lg;
  font-weight: 600;
  color: $echo-text-primary;
  margin-right: $echo-spacing-xs;
}

.edit-icon {
  font-size: 24rpx;
}

.status {
  display: block;
  font-size: $echo-font-sm;
  color: $echo-text-secondary;
  margin-top: $echo-spacing-xs;
}

.menu-list {
  background-color: $echo-bg-card;
  border-radius: $echo-radius-lg;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: $echo-spacing-md $echo-spacing-lg;
  border-bottom: 1rpx solid $echo-divider;
  
  &:last-child {
    border-bottom: none;
  }
  
  &:active {
    background-color: $echo-bg-input;
  }
}

.menu-icon {
  font-size: 40rpx;
  margin-right: $echo-spacing-md;
}

.menu-text {
  flex: 1;
  font-size: $echo-font-md;
  color: $echo-text-primary;
}

.menu-arrow {
  font-size: $echo-font-lg;
  color: $echo-text-placeholder;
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
  align-items: flex-end;
  z-index: $echo-zindex-modal;
}

.modal-content {
  width: 100%;
  background-color: $echo-bg-card;
  border-radius: $echo-radius-xl $echo-radius-xl 0 0;
  padding: $echo-spacing-lg;
  padding-bottom: 60rpx;
}

.modal-title {
  display: block;
  text-align: center;
  font-size: $echo-font-lg;
  font-weight: 600;
  color: $echo-text-primary;
  margin-bottom: $echo-spacing-lg;
}

.emoji-picker {
  display: flex;
  flex-wrap: wrap;
  gap: $echo-spacing-sm;
  justify-content: center;
}

.emoji-option {
  width: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48rpx;
  background-color: $echo-bg-input;
  border-radius: $echo-radius-md;
  
  &--active {
    background-color: $echo-primary-light;
    box-shadow: 0 0 0 4rpx $echo-primary;
  }
}

.divider {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: $echo-spacing-lg 0;
  color: $echo-text-placeholder;
  font-size: $echo-font-sm;
  
  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1rpx;
    background-color: $echo-divider;
    margin: 0 $echo-spacing-md;
  }
}

.upload-btn {
  width: 100%;
  height: 88rpx;
  background-color: $echo-bg-input;
  border-radius: $echo-radius-round;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: $echo-font-md;
  color: $echo-text-primary;
  margin-bottom: $echo-spacing-sm;
}

.cancel-btn {
  width: 100%;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: $echo-font-md;
  color: $echo-text-secondary;
}
</style>

