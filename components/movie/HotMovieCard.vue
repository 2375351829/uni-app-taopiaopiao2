<template>
  <view class="hot-movie-card" @tap="goDetail" hover-class="card-hover">
    <view class="poster-wrap">
      <image class="poster" :src="movie.poster" mode="aspectFill" lazy-load />
      <view class="poster-overlay"></view>
      <view class="rating-badge" v-if="movie.rating > 0">
        <text class="rating-icon">★</text>
        <text class="rating-text">{{ Number(movie.rating).toFixed(1) }}</text>
      </view>
      <view class="playing-tag">
        <text class="tag-text">热映</text>
      </view>
    </view>
    <view class="card-content">
      <text class="movie-name text-ellipsis">{{ movie.title }}</text>
      <view class="card-footer">
        <GradientButton text="购票" type="buy" height="56rpx" fontSize="24rpx" @tap.stop="goBuy" />
      </view>
    </view>
  </view>
</template>
<script>
import GradientButton from '@/components/common/GradientButton.vue'
export default {
  name: 'HotMovieCard',
  components: { GradientButton },
  props: {
    movie: { type: Object, default: () => ({}) }
  },
  methods: {
    goDetail() {
      uni.navigateTo({ url: `/pages/movie/detail?id=${this.movie.id}` })
    },
    goBuy() {
      uni.navigateTo({ url: `/pages/seat/select-cinema?movieId=${this.movie.id}` })
    }
  }
}
</script>
<style lang="scss" scoped>
.hot-movie-card {
  display: flex;
  flex-direction: column;
  width: 200rpx;
  margin-right: 20rpx;
  flex-shrink: 0;
  border-radius: $radius-card;
  overflow: hidden;
  background: $card-bg;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.card-hover {
  transform: translateY(-4rpx);
  box-shadow: 0 8rpx 24rpx rgba(249, 119, 166, 0.2);
}

.poster-wrap {
  position: relative;
  width: 100%;
  height: 280rpx;
  overflow: hidden;
}

.poster {
  width: 100%;
  height: 100%;
}

.poster-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 40%;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.2), transparent);
  pointer-events: none;
}

.rating-badge {
  position: absolute;
  top: 8rpx;
  right: 8rpx;
  display: flex;
  align-items: center;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
  border-radius: 8rpx;
  padding: 4rpx 10rpx;
}

.rating-icon {
  color: $brand-yellow;
  font-size: 20rpx;
  margin-right: 4rpx;
}

.rating-text {
  color: $brand-yellow;
  font-size: 22rpx;
  font-weight: bold;
}

.playing-tag {
  position: absolute;
  top: 8rpx;
  left: 8rpx;
  background: $gradient-buy-btn;
  border-radius: 6rpx;
  padding: 4rpx 12rpx;
}

.tag-text {
  color: #FFFFFF;
  font-size: 18rpx;
  font-weight: 500;
}

.card-content {
  padding: 16rpx 12rpx 12rpx;
  display: flex;
  flex-direction: column;
}

.movie-name {
  font-size: 26rpx;
  color: $text-primary;
  line-height: 1.4;
  font-weight: 500;
  min-height: 72rpx;
}

.card-footer {
  margin-top: 12rpx;
}
</style>
