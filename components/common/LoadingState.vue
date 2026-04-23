<template>
  <view class="loading-wrap" v-if="visible">
    <view class="loading-spinner">
      <view class="loading-dot" v-for="i in 3" :key="i" :style="{ animationDelay: (i - 1) * 0.2 + 's' }"></view>
    </view>
    <text class="loading-text">{{ text }}</text>
  </view>
</template>
<script>
export default {
  name: 'LoadingState',
  props: {
    visible: { type: Boolean, default: true },
    text: { type: String, default: '加载中...' }
  }
}
</script>
<style lang="scss" scoped>
.loading-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80rpx 0;
}
.loading-spinner {
  display: flex;
  align-items: center;
  justify-content: center;
}
.loading-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background: $brand-pink;
  margin: 0 8rpx;
  animation: loading-bounce 1.2s infinite ease-in-out;
}
.loading-text {
  margin-top: 20rpx;
  font-size: 26rpx;
  color: $text-tertiary;
}
@keyframes loading-bounce {
  0%, 80%, 100% {
    transform: scale(0.6);
    opacity: 0.4;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
