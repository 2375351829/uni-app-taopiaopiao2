<template>
  <view class="page-mine">
    <view class="mine-header" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="user-card" v-if="isLoggedIn">
        <image class="user-avatar" :src="userInfo.avatar || '/static/logo.png'" mode="aspectFill" />
        <view class="user-info">
          <text class="user-name">{{ userInfo.nickname || '用户' }}</text>
          <view class="vip-badge" v-if="userInfo.isVip">
            <text class="vip-text">VIP会员</text>
          </view>
        </view>
      </view>
      <view class="user-card" v-else @tap="goLogin">
        <image class="user-avatar" src="/static/logo.png" mode="aspectFill" />
        <view class="user-info">
          <text class="user-name">点击登录</text>
          <text class="user-hint">登录后享受更多服务</text>
        </view>
      </view>
    </view>

    <view class="order-section">
      <view class="section-header">
        <text class="section-title">我的订单</text>
        <view class="section-more" @tap="goOrderList()">
          <text class="more-text">全部订单</text>
          <text class="more-arrow">›</text>
        </view>
      </view>
      <view class="order-tabs">
        <view class="order-tab" @tap="goOrderList(0)">
          <text class="tab-icon">💳</text>
          <text class="tab-label">待支付</text>
        </view>
        <view class="order-tab" @tap="goOrderList(1)">
          <text class="tab-icon">🎫</text>
          <text class="tab-label">待使用</text>
        </view>
        <view class="order-tab" @tap="goOrderList(2)">
          <text class="tab-icon">✅</text>
          <text class="tab-label">已完成</text>
        </view>
        <view class="order-tab" @tap="goOrderList(4)">
          <text class="tab-icon">💰</text>
          <text class="tab-label">退款</text>
        </view>
      </view>
    </view>

    <view class="menu-section">
      <view class="menu-item" v-for="(item, idx) in menuList" :key="idx" @tap="onMenuTap(item)">
        <view class="menu-left">
          <text class="menu-icon">{{ item.icon }}</text>
          <text class="menu-label">{{ item.label }}</text>
        </view>
        <text class="menu-arrow">›</text>
      </view>
    </view>
  </view>
</template>

<script>
import { isLoggedIn as checkLogin, getUserInfo, setUserInfo } from '@/utils/auth'
import { getProfile } from '@/api/modules/user'

export default {
  data() {
    return {
      statusBarHeight: 20,
      isLoggedIn: false,
      userInfo: {},
      menuList: [
        { icon: '🎟️', label: '优惠券', path: '/pages/mine/coupons' },
        { icon: '❤️', label: '想看列表', path: '/pages/mine/wishlist' },
        { icon: '🎬', label: '观影记录', path: '' },
        { icon: '💬', label: '意见反馈', path: '' },
        { icon: 'ℹ️', label: '关于我们', path: '' },
        { icon: '⚙️', label: '设置', path: '/pages/mine/settings' }
      ]
    }
  },
  onShow() {
    this.isLoggedIn = checkLogin()
    if (this.isLoggedIn) {
      this.userInfo = getUserInfo() || {}
      this.fetchProfile()
    }
  },
  onLoad() {
    this.statusBarHeight = uni.getWindowInfo()?.statusBarHeight || 20
  },
  methods: {
    async fetchProfile() {
      try {
        const data = await getProfile()
        const info = {
          id: data.id,
          nickname: data.nickname,
          phone: data.phone,
          avatar: data.avatar,
          isVip: data.is_vip === 1 || data.is_vip === true,
          vipExpireTime: data.vip_expire_time,
          roles: data.roles || []
        }
        this.userInfo = info
        setUserInfo(info)
      } catch (e) {}
    },
    goLogin() {
      uni.navigateTo({ url: '/pages/auth/login' })
    },
    goOrderList(status) {
      let url = '/pages/order/list'
      if (status !== undefined) {
        url += `?status=${status}`
      }
      uni.navigateTo({ url })
    },
    onMenuTap(item) {
      if (item.path) {
        uni.navigateTo({ url: item.path })
      } else {
        uni.showToast({ title: `${item.label}功能开发中`, icon: 'none' })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.page-mine {
  min-height: 100vh;
  background: $page-bg;
}
.mine-header {
  background: $gradient-header;
  padding: 0 $page-padding 40rpx;
}
.user-card {
  display: flex;
  align-items: center;
  padding-top: 20rpx;
}
.user-avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  border: 4rpx solid rgba(255, 255, 255, 0.5);
}
.user-info {
  margin-left: 24rpx;
  display: flex;
  flex-direction: column;
}
.user-name {
  font-size: 36rpx;
  font-weight: bold;
  color: #FFFFFF;
}
.user-hint {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.8);
  margin-top: 8rpx;
}
.vip-badge {
  display: inline-flex;
  align-items: center;
  margin-top: 8rpx;
  padding: 4rpx 16rpx;
  background: linear-gradient(135deg, #FFD700, #FF8C00);
  border-radius: 20rpx;
}
.vip-text {
  font-size: 22rpx;
  color: #FFFFFF;
  font-weight: bold;
}
.order-section {
  background: $card-bg;
  margin: -20rpx $page-padding 20rpx;
  border-radius: $radius-card;
  padding: 24rpx;
  box-shadow: $shadow-card;
  position: relative;
  z-index: 10;
}
.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}
.section-title {
  font-size: 30rpx;
  font-weight: bold;
  color: $text-primary;
}
.section-more {
  display: flex;
  align-items: center;
}
.more-text {
  font-size: 24rpx;
  color: $text-tertiary;
}
.more-arrow {
  font-size: 28rpx;
  color: $text-tertiary;
  margin-left: 4rpx;
}
.order-tabs {
  display: flex;
  justify-content: space-around;
}
.order-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.tab-icon {
  font-size: 44rpx;
  margin-bottom: 8rpx;
}
.tab-label {
  font-size: 24rpx;
  color: $text-secondary;
}
.menu-section {
  background: $card-bg;
  margin: 0 $page-padding;
  border-radius: $radius-card;
  overflow: hidden;
}
.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 24rpx;
  border-bottom: 1rpx solid $card-border;
}
.menu-item:last-child {
  border-bottom: none;
}
.menu-left {
  display: flex;
  align-items: center;
}
.menu-icon {
  font-size: 36rpx;
  margin-right: 20rpx;
}
.menu-label {
  font-size: 28rpx;
  color: $text-primary;
}
.menu-arrow {
  font-size: 28rpx;
  color: $text-tertiary;
}
</style>
