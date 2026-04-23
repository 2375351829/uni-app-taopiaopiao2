<template>
  <view class="movie-list-card" @tap="goDetail" hover-class="card-hover">
    <view class="poster-wrap">
      <image class="poster" :src="movie.poster" mode="aspectFill" lazy-load />
      <view class="poster-overlay"></view>
      <view class="status-tag" :class="movie.status">
        <text class="tag-text">{{ movie.status === 'now_playing' ? '热映' : '待映' }}</text>
      </view>
    </view>
    <view class="info">
      <view class="info-top">
        <text class="movie-name text-ellipsis">{{ movie.title }}</text>
        <view class="rating-wrap" v-if="movie.rating > 0">
          <text class="rating-icon">★</text>
          <text class="rating-score">{{ Number(movie.rating).toFixed(1) }}</text>
        </view>
      </view>
      <view class="info-meta">
        <text class="meta-text text-ellipsis">{{ movie.duration || '' }} {{ (movie.genres || []).join(' / ') }}</text>
      </view>
      <view class="info-meta" v-if="movie.releaseDate">
        <text class="meta-text">{{ formatReleaseDate(movie.releaseDate) }}</text>
      </view>
      <view class="info-meta" v-if="movie.wishCount && !movie.rating">
        <text class="wish-text">{{ formatWishCount(movie.wishCount) }}人想看</text>
      </view>
      <view class="info-bottom">
        <GradientButton v-if="movie.status === 'now_playing'" text="购票" type="buy" height="56rpx" fontSize="24rpx" @tap.stop="goBuy" />
        <GradientButton v-else :text="isWished ? '已想看' : '想看'" :type="isWished ? 'buy' : 'wish'" height="56rpx" fontSize="24rpx" @tap.stop="toggleWish" />
      </view>
    </view>
  </view>
</template>
<script>
import GradientButton from '@/components/common/GradientButton.vue'
export default {
  name: 'MovieListCard',
  components: { GradientButton },
  props: {
    movie: { type: Object, default: () => ({}) },
    isWished: { type: Boolean, default: false }
  },
  methods: {
    goDetail() {
      uni.navigateTo({ url: `/pages/movie/detail?id=${this.movie.id}` })
    },
    goBuy() {
      uni.navigateTo({ url: `/pages/seat/select-cinema?movieId=${this.movie.id}` })
    },
    toggleWish() {
      this.$emit('wish', this.movie)
    },
    formatReleaseDate(dateStr) {
      if (!dateStr) return ''
      const d = new Date(dateStr)
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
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
.movie-list-card {
  display: flex;
  flex-direction: row;
  padding: 20rpx 0;
  border-bottom: 1rpx solid $card-border;
  transition: all 0.3s ease;
}

.card-hover {
  background: rgba(249, 119, 166, 0.03);
}

.poster-wrap {
  position: relative;
  width: 160rpx;
  height: 224rpx;
  border-radius: $radius-card;
  overflow: hidden;
  flex-shrink: 0;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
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

.status-tag {
  position: absolute;
  top: 8rpx;
  left: 8rpx;
  border-radius: 6rpx;
  padding: 4rpx 12rpx;
  
  &.now_playing {
    background: $gradient-buy-btn;
  }
  
  &.coming_soon {
    background: $brand-orange;
  }
}

.tag-text {
  color: #FFFFFF;
  font-size: 18rpx;
  font-weight: 500;
}

.info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  margin-left: 24rpx;
  min-height: 224rpx;
}

.info-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.movie-name {
  font-size: 32rpx;
  font-weight: bold;
  color: $text-primary;
  flex: 1;
  margin-right: 16rpx;
}

.rating-wrap {
  display: flex;
  align-items: center;
}

.rating-icon {
  font-size: 24rpx;
  color: $brand-yellow;
  margin-right: 4rpx;
}

.rating-score {
  font-size: 32rpx;
  font-weight: bold;
  color: $brand-pink;
}

.info-meta {
  margin-top: 8rpx;
}

.meta-text {
  font-size: 24rpx;
  color: $text-secondary;
}

.wish-text {
  font-size: 24rpx;
  color: $brand-orange;
}

.info-bottom {
  display: flex;
  justify-content: flex-end;
  margin-top: 12rpx;
}
</style>
