<!--
  ========================================
  写日记页（独立页面版本）
  ========================================
-->

<template>
  <view class="page-diary-write">
    <diary-editor @diary-published="onPublished" />
  </view>
</template>

<script>
// 导入 AppRouter 路由封装类（禁止直接使用 uni.navigateTo）
import { AppRouter, ROUTES } from '@/common/AppRouter.js'

export default {
  methods: {
    onPublished(diary) {
      // 发布成功后返回
      uni.showToast({
        title: '发布成功',
        icon: 'success'
      })
      
      setTimeout(() => {
        AppRouter.back()
      }, 1500)
    }
  }
}
</script>

<style lang="scss" scoped>
.page-diary-write {
  min-height: 100vh;
  padding: $echo-spacing-md;
  background-color: $echo-bg-page;
}
</style>
