<template>
  <view class="tag-label" :class="[`tag-${type}`, `tag-${size}`]" :style="customStyle">
    <text class="tag-text" :class="[`tag-text-${type}`, `tag-text-${size}`]">{{ text }}</text>
  </view>
</template>
<script>
export default {
  name: 'TagLabel',
  props: {
    text: { type: String, default: '' },
    type: { type: String, default: 'genre' },
    size: { type: String, default: 'small' },
    customStyle: { type: [String, Object], default: '' }
  }
}
</script>
<style lang="scss" scoped>
.tag-label {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: $radius-tag;
}
.tag-small {
  padding: 2rpx 10rpx;
}
.tag-medium {
  padding: 4rpx 16rpx;
}
.tag-text {
  font-weight: 500;
}
.tag-text-small {
  font-size: 20rpx;
}
.tag-text-medium {
  font-size: 24rpx;
}
.tag-genre {
  background: rgba($brand-pink, 0.1);
}
.tag-text-genre {
  color: $brand-pink;
}
.tag-status-pending {
  background: rgba($color-warning, 0.1);
}
.tag-text-status-pending {
  color: $color-warning;
}
.tag-status-paid {
  background: rgba($color-success, 0.1);
}
.tag-text-status-paid {
  color: $color-success;
}
.tag-status-cancelled {
  background: rgba($text-tertiary, 0.1);
}
.tag-text-status-cancelled {
  color: $text-tertiary;
}
.tag-status-refunded {
  background: rgba($color-info, 0.1);
}
.tag-text-status-refunded {
  color: $color-info;
}
.tag-hall {
  background: rgba($brand-orange, 0.1);
}
.tag-text-hall {
  color: $brand-orange;
}
.tag-vip {
  background: linear-gradient(135deg, #FFD700, #FF8C00);
}
.tag-text-vip {
  color: #FFFFFF;
}
</style>
