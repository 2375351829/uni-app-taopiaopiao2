<template>
  <view class="page-settings">
    <view class="settings-header" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="header-bar">
        <image class="back-btn" src="/static/icons/btn_返回.png" mode="aspectFit" @tap="goBack" />
        <text class="header-title">设置</text>
        <view class="header-placeholder"></view>
      </view>
    </view>

    <view class="settings-content">
      <view class="settings-list">
        <view class="settings-item" @tap="goProfile">
          <text class="item-label">个人信息</text>
          <text class="item-arrow">›</text>
        </view>
        <view class="settings-item" @tap="goAdmin" v-if="isAdmin">
          <text class="item-label">管理后台</text>
          <text class="item-arrow">›</text>
        </view>
        <view class="settings-item" @tap="clearCache">
          <text class="item-label">清除缓存</text>
          <text class="item-arrow">›</text>
        </view>
        <view class="settings-item" @tap="aboutUs">
          <text class="item-label">关于我们</text>
          <text class="item-arrow">›</text>
        </view>
      </view>
      <view class="logout-btn" @tap="doLogout">
        <text class="logout-text">退出登录</text>
      </view>
    </view>
  </view>
</template>

<script>
import { logout, isLoggedIn, getUserInfo, getToken, setToken, setUserInfo } from '@/utils/auth'
export default {
  data() {
    return {
      statusBarHeight: 20,
      isAdmin: false
    }
  },
  onLoad() {
    this.statusBarHeight = uni.getWindowInfo()?.statusBarHeight || 20
  },
  onShow() {
    const info = getUserInfo()
    this.isAdmin = isLoggedIn() && info && (info.roles || []).includes('admin')
  },
  methods: {
    goBack() { uni.navigateBack() },
    goProfile() { uni.navigateTo({ url: '/pages/mine/profile' }) },
    goAdmin() {
      uni.navigateTo({ url: '/pages/admin/index' })
    },
    clearCache() {
      const token = getToken()
      const userInfo = getUserInfo()
      uni.clearStorageSync()
      if (token) setToken(token)
      if (userInfo) setUserInfo(userInfo)
      uni.showToast({ title: '缓存已清除', icon: 'success' })
    },
    aboutUs() { uni.showToast({ title: '淘票票 v1.0.0', icon: 'none' }) },
    doLogout() {
      uni.showModal({
        title: '提示', content: '确定退出登录？',
        success: (res) => {
          if (res.confirm) {
            logout()
            uni.reLaunch({ url: '/pages/mine/index' })
          }
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.page-settings {
  min-height: 100vh;
  background: $page-bg;
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.settings-header {
  background: $card-bg;
  flex-shrink: 0;
}
.header-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  padding: 0 $page-padding;
}
.back-btn {
  width: 48rpx;
  height: 48rpx;
}
.header-title {
  font-size: 32rpx;
  font-weight: bold;
  color: $text-primary;
  flex: 1;
  text-align: center;
  margin: 0 20rpx;
}
.header-placeholder {
  width: 48rpx;
}
.settings-content {
  flex: 1;
  padding-bottom: env(safe-area-inset-bottom);
}
.settings-list {
  background: $card-bg;
  margin: 20rpx $page-padding;
  border-radius: $radius-card;
  overflow: hidden;
}
.settings-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 28rpx 24rpx;
  border-bottom: 1rpx solid $card-border;
}
.settings-item:last-child { border-bottom: none; }
.item-label { font-size: 28rpx; color: $text-primary; }
.item-arrow { font-size: 28rpx; color: $text-tertiary; }
.logout-btn {
  margin: 40rpx $page-padding;
  padding: 28rpx;
  text-align: center;
  background: $card-bg;
  border-radius: $radius-card;
}
.logout-text { font-size: 28rpx; color: $color-error; }
</style>
