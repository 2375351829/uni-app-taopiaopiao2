<template>
  <view class="gradient-btn-wrap" :class="[`gradient-${type}`, { 'gradient-btn-disabled': disabled }]" :style="{ width: width, height: height, fontSize: fontSize }" @tap="handleTap">
    <text class="gradient-btn-text" :style="{ fontSize: fontSize }">{{ text }}</text>
  </view>
</template>
<script>
export default {
  name: 'GradientButton',
  props: {
    text: { type: String, default: '按钮' },
    type: { type: String, default: 'buy' },
    width: { type: String, default: '' },
    height: { type: String, default: '64rpx' },
    fontSize: { type: String, default: '26rpx' },
    disabled: { type: Boolean, default: false }
  },
  methods: {
    handleTap() {
      if (!this.disabled) {
        this.$emit('tap')
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.gradient-btn-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: $radius-buy-btn;
  padding: 0 30rpx;
  transition: opacity 0.2s;
  &:active {
    opacity: 0.8;
  }
}
.gradient-btn-text {
  color: #FFFFFF;
  font-weight: bold;
}
.gradient-buy {
  background: $gradient-buy-btn;
}
.gradient-wish {
  background: $gradient-wish-btn;
}
.gradient-coupon {
  background: $gradient-coupon-btn;
}
.gradient-share {
  background: $gradient-share-btn;
}
.gradient-btn-disabled {
  opacity: 0.5;
}
</style>
