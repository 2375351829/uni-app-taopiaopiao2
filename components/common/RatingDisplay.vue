<template>
  <view class="rating-wrap">
    <text class="rating-score" :class="{ 'rating-large': size === 'large' }" :style="{ color: score > 0 ? $brand-pink : $text-tertiary }">{{ displayScore }}</text>
    <view v-if="showTag && score > 0" class="rating-tag">
      <text class="rating-tag-text">{{ tagText }}</text>
    </view>
  </view>
</template>
<script>
export default {
  name: 'RatingDisplay',
  props: {
    score: { type: [Number, String], default: 0 },
    size: { type: String, default: 'normal' },
    showTag: { type: Boolean, default: false }
  },
  computed: {
    displayScore() {
      const s = Number(this.score)
      if (!s && s !== 0) return '暂无'
      return s.toFixed(1)
    },
    tagText() {
      const s = Number(this.score)
      if (s >= 9) return '神作'
      if (s >= 8) return '优秀'
      if (s >= 7) return '推荐'
      if (s >= 6) return '还行'
      return '一般'
    }
  }
}
</script>
<style lang="scss" scoped>
.rating-wrap {
  display: flex;
  align-items: center;
}
.rating-score {
  font-weight: bold;
  font-size: 28rpx;
  color: $brand-pink;
}
.rating-large {
  font-size: 48rpx;
}
.rating-tag {
  margin-left: 8rpx;
  padding: 2rpx 10rpx;
  background: rgba($brand-pink, 0.1);
  border-radius: $radius-tag;
}
.rating-tag-text {
  font-size: 20rpx;
  color: $brand-pink;
}
</style>
