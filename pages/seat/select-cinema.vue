<template>
  <view class="page-select-cinema">
    <view class="cinema-header" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="header-bar">
        <image class="back-btn" src="/static/icons/btn_返回.png" mode="aspectFit" @tap="goBack" />
        <text class="header-title text-ellipsis">选择影院</text>
        <view class="header-placeholder"></view>
      </view>
    </view>

    <view class="movie-brief" v-if="movie.title">
      <image class="brief-poster" :src="movie.poster" mode="aspectFill" />
      <view class="brief-info">
        <text class="brief-title">{{ movie.title }}</text>
        <text class="brief-meta">{{ Number(movie.rating).toFixed(1) }}分 | {{ movie.duration }}</text>
      </view>
    </view>

    <scroll-view scroll-y class="cinema-scroll">
      <view class="cinema-list">
        <view class="cinema-item" v-for="cinema in cinemaList" :key="cinema.id" @tap="goSelectSession(cinema)">
          <view class="cinema-main">
            <text class="cinema-name text-ellipsis">{{ cinema.name }}</text>
            <text class="cinema-address text-ellipsis">{{ cinema.address }}</text>
            <view class="cinema-bottom">
              <text class="cinema-price">¥{{ cinema.minPrice }}起</text>
              <text class="cinema-distance">{{ formatDistance(cinema.distance) }}</text>
            </view>
          </view>
          <view class="cinema-tags">
            <text class="tag" v-for="tag in cinema.tags" :key="tag">{{ tag }}</text>
          </view>
        </view>
      </view>
      <EmptyState v-if="!cinemaList.length && !loading" text="附近暂无影院" />
    </scroll-view>
  </view>
</template>

<script>
import EmptyState from '@/components/common/EmptyState.vue'
import { getNearbyCinemas } from '@/api/modules/cinema'
import { getMovieDetail } from '@/api/modules/movie'
import { resolveUrl } from '@/utils/request'

export default {
  components: { EmptyState },
  data() {
    return {
      statusBarHeight: 20,
      movieId: 0,
      loading: false,
      movie: { id: 0, title: '', poster: '', rating: 0, duration: '' },
      cinemaList: [],
      lat: 29.56,
      lng: 106.55
    }
  },
  onLoad(options) {
    this.statusBarHeight = uni.getWindowInfo()?.statusBarHeight || 20
    if (options.movieId) {
      this.movieId = options.movieId
      this.loadMovie()
      this.getLocationAndLoadCinemas()
    }
  },
  methods: {
    goBack() { uni.navigateBack() },
    async loadMovie() {
      try {
        const data = await getMovieDetail(this.movieId)
        this.movie = {
          id: data.id,
          title: data.title || '',
          poster: resolveUrl(data.poster_url) || '',
          rating: data.rating || 0,
          duration: data.duration || ''
        }
      } catch (e) {}
    },
    async loadCinemas() {
      this.loading = true
      try {
        const data = await getNearbyCinemas({ lat: this.lat, lng: this.lng })
        this.cinemaList = ((Array.isArray(data) ? data : []).list || data || []).map(c => ({
          id: c.id,
          name: c.name || '',
          address: c.address || '',
          distance: c.distance || 0,
          minPrice: c.min_price || c.minPrice || '--',
          tags: c.tags || []
        }))
      } catch (e) {
        this.cinemaList = []
      } finally {
        this.loading = false
      }
    },
    async getLocationAndLoadCinemas() {
      try {
        const res = await uni.getLocation({ type: 'gcj02' })
        if (res.latitude && res.longitude) {
          this.lat = res.latitude
          this.lng = res.longitude
        }
      } catch (e) {
        console.log('获取位置失败，使用默认位置')
      }
      this.loadCinemas()
    },
    formatDistance(km) {
      if (km < 1) return `${Math.round(km * 1000)}m`
      return `${Number(km).toFixed(1)}km`
    },
    goSelectSession(cinema) {
      uni.navigateTo({
        url: `/pages/seat/select-session?movieId=${this.movieId}&cinemaId=${cinema.id}&cinemaName=${encodeURIComponent(cinema.name)}&movieTitle=${encodeURIComponent(this.movie.title)}`
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.page-select-cinema {
  min-height: 100vh;
  background: $page-bg;
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.cinema-header {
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
.back-btn { width: 48rpx; height: 48rpx; }
.header-title {
  font-size: 32rpx;
  font-weight: bold;
  color: $text-primary;
  flex: 1;
  text-align: center;
  margin: 0 20rpx;
}
.header-placeholder { width: 48rpx; }
.movie-brief {
  display: flex;
  align-items: center;
  padding: 20rpx $page-padding;
  background: $card-bg;
  border-bottom: 1rpx solid $card-border;
  flex-shrink: 0;
}
.brief-poster { width: 80rpx; height: 112rpx; border-radius: $radius-tag; }
.brief-info { flex: 1; margin-left: 20rpx; display: flex; flex-direction: column; justify-content: center; }
.brief-title { font-size: 28rpx; font-weight: bold; color: $text-primary; }
.brief-meta { font-size: 22rpx; color: $text-secondary; margin-top: 8rpx; }
.cinema-scroll { width: 100%; flex: 1; }
.cinema-list { padding: 20rpx $page-padding; }
.cinema-item {
  background: $card-bg;
  border-radius: $radius-card;
  padding: 24rpx;
  margin-bottom: 16rpx;
  box-shadow: $shadow-card;
}
.cinema-main { }
.cinema-name { font-size: 30rpx; font-weight: bold; color: $text-primary; }
.cinema-address { font-size: 24rpx; color: $text-secondary; margin-top: 8rpx; display: block; }
.cinema-bottom { display: flex; justify-content: space-between; align-items: center; margin-top: 12rpx; }
.cinema-price { font-size: 28rpx; font-weight: bold; color: $brand-pink; }
.cinema-distance { font-size: 22rpx; color: $text-tertiary; }
.cinema-tags { display: flex; flex-wrap: wrap; margin-top: 12rpx; }
.tag {
  font-size: 20rpx;
  color: $brand-orange;
  padding: 4rpx 12rpx;
  border: 1rpx solid $brand-orange;
  border-radius: $radius-tag;
  margin-right: 10rpx;
  margin-bottom: 6rpx;
}
</style>
