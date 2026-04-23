<template>
  <view class="page-profile">
    <view class="profile-header" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="header-bar">
        <image class="back-btn" src="/static/icons/btn_返回.png" mode="aspectFit" @tap="goBack" />
        <text class="header-title">个人资料</text>
        <view class="header-placeholder"></view>
      </view>
    </view>

    <view class="profile-content">
      <view class="profile-list">
        <view class="profile-item">
          <text class="item-label">头像</text>
          <image class="item-avatar" :src="userInfo.avatar || '/static/logo.png'" mode="aspectFill" />
        </view>
        <view class="profile-item" @tap="editNickname">
          <text class="item-label">昵称</text>
          <view class="item-value-wrap">
            <text class="item-value">{{ userInfo.nickname || '未设置' }}</text>
            <text class="item-arrow">›</text>
          </view>
        </view>
        <view class="profile-item">
          <text class="item-label">手机号</text>
          <text class="item-value">{{ userInfo.phone || '未绑定' }}</text>
        </view>
        <view class="profile-item">
          <text class="item-label">VIP</text>
          <text class="item-value">{{ userInfo.isVip ? '是' : '否' }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getUserInfo, setUserInfo } from '@/utils/auth'
import { getProfile, updateProfile } from '@/api/modules/user'
export default {
  data() { return { userInfo: {}, loading: false, statusBarHeight: 20 } },
  onLoad() {
    this.statusBarHeight = uni.getWindowInfo()?.statusBarHeight || 20
  },
  onShow() {
    this.userInfo = getUserInfo() || {}
    this.fetchProfile()
  },
  methods: {
    goBack() { uni.navigateBack() },
    async fetchProfile() {
      try {
        const data = await getProfile()
        this.userInfo = {
          id: data.id,
          nickname: data.nickname,
          phone: data.phone,
          avatar: data.avatar,
          isVip: data.is_vip === 1 || data.is_vip === true,
          vipExpireTime: data.vip_expire_time
        }
        setUserInfo(this.userInfo)
      } catch (e) {}
    },
    async editNickname() {
      const res = await new Promise(resolve => {
        uni.showModal({
          title: '修改昵称',
          editable: true,
          placeholderText: '请输入新昵称',
          content: this.userInfo.nickname || '',
          success: resolve
        })
      })
      if (res.confirm && res.content && res.content.trim()) {
        const nickname = res.content.trim()
        try {
          await updateProfile({ nickname })
          this.userInfo.nickname = nickname
          setUserInfo(this.userInfo)
          uni.showToast({ title: '修改成功', icon: 'success' })
        } catch (e) {}
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.page-profile {
  height: 100vh;
  background: $page-bg;
  display: flex;
  flex-direction: column;
}
.profile-header {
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
.profile-content {
  flex: 1;
  padding-bottom: env(safe-area-inset-bottom);
}
.profile-list {
  background: $card-bg;
  margin: 20rpx $page-padding;
  border-radius: $radius-card;
  overflow: hidden;
}
.profile-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 28rpx 24rpx;
  border-bottom: 1rpx solid $card-border;
}
.profile-item:last-child { border-bottom: none; }
.item-label { font-size: 28rpx; color: $text-primary; }
.item-value { font-size: 28rpx; color: $text-secondary; }
.item-value-wrap { display: flex; align-items: center; }
.item-arrow { font-size: 28rpx; color: $text-tertiary; margin-left: 8rpx; }
.item-avatar { width: 80rpx; height: 80rpx; border-radius: 50%; }
</style>
