<template>
  <view class="page-cinema-detail">
    <view class="detail-header" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="header-bar">
        <image class="back-btn" src="/static/icons/btn_返回.png" mode="aspectFit" @tap="goBack" />
        <text class="header-title text-ellipsis">{{ cinema.name }}</text>
        <view class="header-placeholder"></view>
      </view>
    </view>

    <scroll-view scroll-y class="detail-scroll">
      <view class="cinema-header">
        <text class="cinema-name">{{ cinema.name }}</text>
        <view class="cinema-rating">
          <text class="rating-score">{{ Number(cinema.rating).toFixed(1) }}</text>
          <text class="rating-label">分</text>
        </view>
        <text class="cinema-address">{{ cinema.address }}</text>
        <view class="cinema-contact">
          <text class="contact-item">📞 {{ cinema.phone }}</text>
          <text class="contact-item">🕐 {{ cinema.businessHours }}</text>
        </view>
        <view class="cinema-facilities">
          <text class="facility-tag" v-for="f in cinema.facilities" :key="f">{{ f }}</text>
        </view>
      </view>

      <view class="action-row">
        <view class="action-item" @tap="callCinema">
          <text class="action-icon">📞</text>
          <text class="action-label">电话</text>
        </view>
        <view class="action-item" @tap="navigateTo">
          <text class="action-icon">🧭</text>
          <text class="action-label">导航</text>
        </view>
        <view class="action-item" @tap="collectCinema">
          <text class="action-icon">{{ isCollected ? '⭐' : '☆' }}</text>
          <text class="action-label">{{ isCollected ? '已收藏' : '收藏' }}</text>
        </view>
      </view>

      <view class="hall-section">
        <text class="section-title">影厅配置</text>
        <view class="hall-list">
          <view class="hall-item" v-for="hall in cinema.halls" :key="hall.id">
            <text class="hall-name">{{ hall.name }}</text>
            <text class="hall-type">{{ hall.type }}</text>
            <text class="hall-seats">{{ hall.seatCount }}座</text>
          </view>
        </view>
      </view>

      <view class="movie-section">
        <text class="section-title">在映影片</text>
        <scroll-view scroll-x class="movie-scroll" enhanced :show-scrollbar="false">
          <view class="movie-list">
            <view class="movie-item" v-for="movie in cinema.movies" :key="movie.id" @tap="goMovieSchedule(movie)">
              <image class="movie-poster" :src="movie.poster" mode="aspectFill" lazy-load />
              <text class="movie-name text-ellipsis">{{ movie.title }}</text>
              <text class="movie-rating" v-if="movie.rating > 0">{{ Number(movie.rating).toFixed(1) }}分</text>
            </view>
          </view>
        </scroll-view>
      </view>

      <view class="schedule-section">
        <text class="section-title">今日排片</text>
        <view class="schedule-list">
          <view class="schedule-item" v-for="s in schedules" :key="s.id" @tap="goSelectSeat(s)">
            <view class="schedule-left">
              <text class="schedule-time">{{ s.showTime }}</text>
              <text class="schedule-end">{{ s.endTime }}散场</text>
            </view>
            <view class="schedule-center">
              <text class="schedule-hall">{{ s.hallName }}</text>
              <text class="schedule-lang">{{ s.languageVersion }}</text>
            </view>
            <view class="schedule-right">
              <text class="schedule-price">¥{{ s.price }}</text>
              <GradientButton text="购票" type="buy" height="48rpx" fontSize="22rpx" />
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import GradientButton from '@/components/common/GradientButton.vue'
import { getCinemaDetail, getCinemaSchedules, getCinemaMovies } from '@/api/modules/cinema'
import { resolveUrl } from '@/utils/request'
export default {
  components: { GradientButton },
  data() {
    return {
      cinemaId: 0,
      statusBarHeight: 20,
      isCollected: false,
      loading: false,
      cinema: {
        id: 0, name: '', rating: 0,
        address: '', phone: '', businessHours: '',
        facilities: [], halls: [], movies: [],
        latitude: 0, longitude: 0
      },
      schedules: []
    }
  },
  onLoad(options) {
    this.statusBarHeight = uni.getWindowInfo()?.statusBarHeight || 20
    this.cinemaId = options.id || 0
    if (this.cinemaId) {
      this.loadCinemaDetail(this.cinemaId)
    }
  },
  methods: {
    goBack() {
      uni.navigateBack({ delta: 1 })
    },
    async loadCinemaDetail(id) {
      this.loading = true
      try {
        const cinemaRes = await getCinemaDetail(id).catch(() => null)
        let moviesRes = null
        let schedulesRes = null
        try { moviesRes = await getCinemaMovies(id) } catch (e) { console.warn('获取影片列表失败', e) }
        try { schedulesRes = await getCinemaSchedules(id) } catch (e) { console.warn('获取排片失败', e) }

        if (cinemaRes) {
          this.cinema = {
            id: cinemaRes.id,
            name: cinemaRes.name,
            rating: cinemaRes.rating || 0,
            address: cinemaRes.address,
            phone: cinemaRes.phone || '',
            businessHours: cinemaRes.business_hours || '',
            facilities: typeof cinemaRes.services === 'string' ? cinemaRes.services.split(',') : (cinemaRes.services || []),
            halls: (cinemaRes.halls || []).map(h => ({
              id: h.id,
              name: h.name,
              type: h.hall_type || h.type || '',
              seatCount: h.total_seats || h.seat_count || h.seatCount || 0
            })),
            movies: (moviesRes || []).map(m => ({
              id: m.id,
              title: m.title,
              poster: resolveUrl(m.poster_url),
              rating: m.rating || 0
            })),
            latitude: cinemaRes.latitude,
            longitude: cinemaRes.longitude
          }
        }

        if (schedulesRes) {
          this.schedules = (schedulesRes.list || schedulesRes || []).map(s => ({
            id: s.id,
            movieId: s.movie_id || s.movieId,
            showTime: s.show_time || s.showTime,
            endTime: s.end_time || s.endTime,
            hallName: s.hall ? s.hall.name : (s.hall_name || s.hallName || ''),
            languageVersion: s.language_version || s.languageVersion || '',
            price: s.price || 0
          }))
        }
      } catch (e) {
        uni.showToast({ title: '加载失败', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    callCinema() { uni.makePhoneCall({ phoneNumber: this.cinema.phone }) },
    navigateTo() {
      uni.openLocation({
        latitude: Number(this.cinema.latitude), longitude: Number(this.cinema.longitude),
        name: this.cinema.name, address: this.cinema.address
      })
    },
    collectCinema() {
      this.isCollected = !this.isCollected
      uni.showToast({ title: this.isCollected ? '已收藏' : '已取消收藏', icon: 'none' })
    },
    goMovieSchedule(movie) {
      uni.navigateTo({ url: `/pages/seat/select-session?movieId=${movie.id}&cinemaId=${this.cinemaId}&cinemaName=${encodeURIComponent(this.cinema.name)}&movieTitle=${encodeURIComponent(movie.title)}` })
    },
    goSelectSeat(schedule) {
      const movie = this.cinema.movies.find(m => m.id === schedule.movieId)
      const movieTitle = movie ? encodeURIComponent(movie.title) : ''
      const hallName = schedule.hallName ? encodeURIComponent(schedule.hallName) : ''
      const showTime = schedule.showTime ? encodeURIComponent(schedule.showTime) : ''
      const cinemaName = this.cinema.name ? encodeURIComponent(this.cinema.name) : ''
      uni.navigateTo({
        url: `/pages/seat/select-seat?movieId=${schedule.movieId}&cinemaId=${this.cinemaId}&cinemaName=${cinemaName}&sessionId=${schedule.id}&hallName=${hallName}&showTime=${showTime}&price=${schedule.price}&movieTitle=${movieTitle}`
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.page-cinema-detail {
  min-height: 100vh;
  background: $page-bg;
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.detail-header {
  background: $card-bg;
  position: sticky;
  top: 0;
  z-index: 100;
}
.header-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  padding: 0 $page-padding;
}
.back-btn {
  width: 48rpx;
  height: 48rpx;
}
.header-title {
  font-size: 32rpx;
  font-weight: bold;
  color: $text-primary;
  flex: 1;
  text-align: center;
  margin: 0 20rpx;
}
.header-placeholder {
  width: 48rpx;
}
.detail-scroll {
  width: 100%;
  flex: 1;
}
.cinema-header { background: $card-bg; padding: 30rpx $page-padding; }
.cinema-name { font-size: 36rpx; font-weight: bold; color: $text-primary; }
.cinema-rating { display: flex; align-items: baseline; margin-top: 8rpx; }
.rating-score { font-size: 32rpx; font-weight: bold; color: $brand-pink; }
.rating-label { font-size: 24rpx; color: $text-tertiary; margin-left: 4rpx; }
.cinema-address { font-size: 26rpx; color: $text-secondary; margin-top: 12rpx; }
.cinema-contact { margin-top: 12rpx; }
.contact-item { font-size: 24rpx; color: $text-secondary; margin-right: 30rpx; }
.cinema-facilities { display: flex; flex-wrap: wrap; margin-top: 16rpx; }
.facility-tag { font-size: 22rpx; color: $brand-orange; padding: 4rpx 14rpx; border: 1rpx solid $brand-orange; border-radius: $radius-tag; margin-right: 12rpx; margin-bottom: 8rpx; }
.action-row { display: flex; background: $card-bg; margin-top: 20rpx; padding: 24rpx 0; border-top: 1rpx solid $card-border; border-bottom: 1rpx solid $card-border; }
.action-item { flex: 1; display: flex; flex-direction: column; align-items: center; }
.action-icon { font-size: 40rpx; }
.action-label { font-size: 22rpx; color: $text-secondary; margin-top: 8rpx; }
.hall-section, .movie-section, .schedule-section { background: $card-bg; margin-top: 20rpx; padding: 24rpx $page-padding; }
.section-title { font-size: 30rpx; font-weight: bold; color: $text-primary; margin-bottom: 20rpx; }
.hall-list { display: flex; flex-wrap: wrap; }
.hall-item { display: flex; align-items: center; padding: 12rpx 20rpx; background: $page-bg; border-radius: $radius-tag; margin-right: 16rpx; margin-bottom: 12rpx; }
.hall-name { font-size: 24rpx; color: $text-primary; margin-right: 8rpx; }
.hall-type { font-size: 22rpx; color: $brand-orange; margin-right: 8rpx; }
.hall-seats { font-size: 22rpx; color: $text-tertiary; }
.movie-scroll { white-space: nowrap; }
.movie-list { display: flex; }
.movie-item { width: 160rpx; margin-right: 20rpx; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; }
.movie-poster { width: 160rpx; height: 224rpx; border-radius: $radius-tag; }
.movie-name { font-size: 24rpx; color: $text-primary; margin-top: 8rpx; width: 100%; text-align: center; }
.movie-rating { font-size: 22rpx; color: $brand-pink; margin-top: 4rpx; width: 100%; text-align: center; }
.schedule-list { }
.schedule-item { display: flex; align-items: center; justify-content: space-between; padding: 20rpx 0; border-bottom: 1rpx solid $card-border; }
.schedule-item:last-child { border-bottom: none; }
.schedule-left { min-width: 120rpx; }
.schedule-time { font-size: 30rpx; font-weight: bold; color: $text-primary; }
.schedule-end { font-size: 22rpx; color: $text-tertiary; }
.schedule-center { flex: 1; margin-left: 20rpx; }
.schedule-hall { font-size: 24rpx; color: $text-primary; }
.schedule-lang { font-size: 22rpx; color: $text-tertiary; }
.schedule-right { display: flex; flex-direction: column; align-items: flex-end; }
.schedule-price { font-size: 28rpx; font-weight: bold; color: $brand-pink; margin-bottom: 8rpx; }
</style>
