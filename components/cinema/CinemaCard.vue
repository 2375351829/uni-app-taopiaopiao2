<template>
  <view class="cinema-card" @tap="goDetail">
    <view class="cinema-top">
      <image v-if="cinema.cover" class="cinema-cover" :src="cinema.cover" mode="aspectFill" lazy-load />
      <view class="cinema-info">
        <text class="cinema-name text-ellipsis">{{ cinema.name }}</text>
        <view class="cinema-rating" v-if="cinema.rating">
          <text class="rating-score">{{ Number(cinema.rating).toFixed(1) }}</text>
          <text class="rating-label">分</text>
        </view>
        <text class="cinema-address text-ellipsis">{{ cinema.address }}</text>
        <view class="cinema-distance" v-if="cinema.distance">
          <text class="distance-text">{{ formatDistance(cinema.distance) }}</text>
        </view>
      </view>
    </view>
    <view class="cinema-tags" v-if="cinema.tags && cinema.tags.length">
      <view class="tag-item" v-for="(tag, idx) in cinema.tags" :key="idx">
        <text class="tag-text">{{ tag }}</text>
      </view>
    </view>
    <view class="cinema-movies" v-if="cinema.movieCount">
      <text class="movie-count">{{ cinema.movieCount }}部影片在映</text>
    </view>
  </view>
</template>
<script>
export default {
  name: 'CinemaCard',
  props: {
    cinema: { type: Object, default: () => ({}) }
  },
  methods: {
    goDetail() {
      uni.navigateTo({ url: `/pages/cinema/detail?id=${this.cinema.id}` })
    },
    formatDistance(km) {
      if (km === null || km === undefined) return ''
      if (km < 1) return `${Math.round(km * 1000)}m`
      return `${km.toFixed(1)}km`
    }
  }
}
</script>
<style lang="scss" scoped>
.cinema-card {
  background: $card-bg;
  border-radius: $radius-card;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: $shadow-card;
}
.cinema-top {
  display: flex;
  flex-direction: row;
}
.cinema-cover {
  width: 140rpx;
  height: 140rpx;
  border-radius: $radius-card;
  flex-shrink: 0;
  margin-right: 20rpx;
}
.cinema-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.cinema-name {
  font-size: 30rpx;
  font-weight: bold;
  color: $text-primary;
}
.cinema-rating {
  display: flex;
  align-items: baseline;
  margin-top: 4rpx;
}
.rating-score {
  font-size: 28rpx;
  font-weight: bold;
  color: $brand-pink;
}
.rating-label {
  font-size: 22rpx;
  color: $text-tertiary;
  margin-left: 4rpx;
}
.cinema-address {
  font-size: 24rpx;
  color: $text-secondary;
  margin-top: 8rpx;
}
.cinema-distance {
  margin-top: 4rpx;
}
.distance-text {
  font-size: 22rpx;
  color: $brand-orange;
}
.cinema-tags {
  display: flex;
  flex-wrap: wrap;
  margin-top: 16rpx;
}
.tag-item {
  padding: 4rpx 12rpx;
  background: rgba($brand-pink, 0.08);
  border-radius: $radius-tag;
  margin-right: 12rpx;
  margin-bottom: 8rpx;
}
.tag-text {
  font-size: 20rpx;
  color: $brand-pink;
}
.cinema-movies {
  margin-top: 12rpx;
}
.movie-count {
  font-size: 22rpx;
  color: $text-tertiary;
}
</style>
