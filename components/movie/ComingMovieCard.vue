<template>
  <view class="coming-movie-card" @tap="goDetail" hover-class="card-hover">
    <view class="poster-wrap">
      <image class="poster" :src="movie.poster" mode="aspectFill" lazy-load />
      <view class="poster-overlay"></view>
      <view class="date-badge" v-if="movie.releaseDate">
        <text class="date-label">上映</text>
        <text class="date-text">{{ formatDate(movie.releaseDate) }}</text>
      </view>
      <view class="coming-tag">
        <text class="tag-text">待映</text>
      </view>
    </view>
    <view class="card-content">
      <text class="movie-name text-ellipsis">{{ movie.title }}</text>
      <view class="wish-info" v-if="movie.wishCount">
        <text class="wish-icon">♡</text>
        <text class="wish-count">{{ formatWishCount(movie.wishCount) }}人想看</text>
      </view>
      <view class="card-footer">
        <GradientButton :text="isWished ? '已想看' : '想看'" :type="isWished ? 'buy' : 'wish'" height="56rpx" fontSize="24rpx" @tap.stop="toggleWish" />
      </view>
    </view>
  </view>
</template>
<script>
import GradientButton from '@/components/common/GradientButton.vue'
export default {
  name: 'ComingMovieCard',
  components: { GradientButton },
  props: {
    movie: { type: Object, default: () => ({}) },
    isWished: { type: Boolean, default: false }
  },
  methods: {
    goDetail() {
      uni.navigateTo({ url: `/pages/movie/detail?id=${this.movie.id}` })
    },
    toggleWish() {
      this.$emit('wish', this.movie)
    },
    formatDate(dateStr) {
      if (!dateStr) return ''
      const d = new Date(dateStr)
      return `${d.getMonth() + 1}月${d.getDate()}日`
    },
    formatWishCount(count) {
      if (count >= 10000) {
        return (count / 10000).toFixed(1) + '万'
      }
      return count
    }
  }
}
</script>
<style lang="scss" scoped>
.coming-movie-card {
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
  box-shadow: 0 8rpx 24rpx rgba(255, 140, 0, 0.2);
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
  height: 50%;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.4), transparent);
  pointer-events: none;
}

.date-badge {
  position: absolute;
  bottom: 8rpx;
  left: 8rpx;
  right: 8rpx;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.date-label {
  color: rgba(255, 255, 255, 0.8);
  font-size: 18rpx;
}

.date-text {
  color: #FFFFFF;
  font-size: 24rpx;
  font-weight: bold;
}

.coming-tag {
  position: absolute;
  top: 8rpx;
  left: 8rpx;
  background: $brand-orange;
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

.wish-info {
  display: flex;
  align-items: center;
  margin-top: 8rpx;
}

.wish-icon {
  font-size: 22rpx;
  color: $brand-orange;
  margin-right: 4rpx;
}

.wish-count {
  font-size: 22rpx;
  color: $brand-orange;
}

.card-footer {
  margin-top: 12rpx;
}
</style>
