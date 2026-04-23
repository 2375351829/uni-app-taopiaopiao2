<template>
  <view class="empty-wrap">
    <image v-if="image" class="empty-image" :src="image" mode="aspectFit" />
    <view v-else class="empty-icon-wrap">
      <text class="empty-icon-text">📭</text>
    </view>
    <text class="empty-text">{{ text }}</text>
    <view v-if="actionText" class="empty-action" @tap="$emit('action')">
      <text class="empty-action-text">{{ actionText }}</text>
    </view>
  </view>
</template>
<script>
export default {
  name: 'EmptyState',
  props: {
    image: { type: String, default: '' },
    text: { type: String, default: '暂无数据' },
    actionText: { type: String, default: '' }
  }
}
</script>
<style lang="scss" scoped>
.empty-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 60rpx;
}
.empty-image {
  width: 240rpx;
  height: 240rpx;
  margin-bottom: 30rpx;
}
.empty-icon-wrap {
  margin-bottom: 30rpx;
}
.empty-icon-text {
  font-size: 80rpx;
}
.empty-text {
  font-size: 28rpx;
  color: $text-tertiary;
  margin-bottom: 30rpx;
}
.empty-action {
  padding: 16rpx 48rpx;
  background: $gradient-buy-btn;
  border-radius: $radius-buy-btn;
}
.empty-action-text {
  color: #FFFFFF;
  font-size: 28rpx;
  font-weight: bold;
}
</style>
