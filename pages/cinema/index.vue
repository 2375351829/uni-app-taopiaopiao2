<template>
  <view class="page-cinema">
    <view class="cinema-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="navbar-content">
        <text class="navbar-title">影院</text>
        <view class="navbar-right" @tap="goSearch">
          <image class="search-icon" src="/static/icons/btn_搜索.png" mode="aspectFit" />
        </view>
      </view>
    </view>

    <view class="view-toggle">
      <view class="toggle-item" :class="{ active: viewMode === 'list' }" @tap="viewMode = 'list'">
        <text class="toggle-text">列表</text>
      </view>
      <view class="toggle-item" :class="{ active: viewMode === 'map' }" @tap="viewMode = 'map'">
        <text class="toggle-text">地图</text>
      </view>
    </view>

    <view v-if="viewMode === 'list'" class="cinema-list">
      <scroll-view scroll-y class="cinema-scroll" @scrolltolower="loadMore">
        <view class="cinema-list-content">
          <CinemaCard v-for="cinema in cinemaList" :key="cinema.id" :cinema="cinema" />
        </view>
        <view class="list-bottom">
          <text class="bottom-text">{{ isLoading ? '加载中...' : hasMore ? '上拉加载更多' : '没有更多了' }}</text>
        </view>
      </scroll-view>
    </view>

    <view v-else class="cinema-map">
      <map class="map-container" :latitude="location.latitude" :longitude="location.longitude" :markers="markers" :scale="13" show-location @markertap="onMarkerTap" />
      <view class="map-card" v-if="selectedCinema">
        <CinemaCard :cinema="selectedCinema" />
      </view>
    </view>
  </view>
</template>

<script>
import CinemaCard from '@/components/cinema/CinemaCard.vue'
import { getCinemaList, getNearbyCinemas } from '@/api/modules/cinema'
import { resolveUrl } from '@/utils/request'

export default {
  components: { CinemaCard },
  data() {
    return {
      statusBarHeight: 20,
      viewMode: 'list',
      isLoading: false,
      loading: false,
      page: 1,
      pageSize: 10,
      total: 0,
      location: { latitude: 29.666181, longitude: 106.610257 },
      selectedCinema: null,
      cinemaList: []
    }
  },
  computed: {
    hasMore() {
      return this.page * this.pageSize < this.total
    },
    markers() {
      return this.cinemaList.map(cinema => ({
        id: cinema.id,
        latitude: cinema.latitude,
        longitude: cinema.longitude,
        title: cinema.name,
        iconPath: '/static/icons/btn_定位.png',
        width: 30,
        height: 30,
        callout: {
          content: cinema.name,
          display: 'BYCLICK',
          borderRadius: 8,
          padding: 6,
          fontSize: 12
        }
      }))
    }
  },
  onLoad() {
    this.statusBarHeight = uni.getWindowInfo()?.statusBarHeight || 20
    this.loadCinemas()
  },
  methods: {
    goSearch() {
      uni.navigateTo({ url: '/pages/search/index' })
    },
    async loadCinemas() {
      this.loading = true
      try {
        let res
        try {
          res = await getNearbyCinemas({ lat: this.location.latitude, lng: this.location.longitude, page: this.page, pageSize: this.pageSize })
        } catch (e) {
          res = await getCinemaList({ page: this.page, pageSize: this.pageSize })
        }
        const list = (res.list || res || []).map(c => ({
          id: c.id,
          name: c.name,
          cover: resolveUrl(c.cover_url),
          rating: c.rating || 0,
          address: c.address,
          distance: c.distance || 0,
          tags: typeof c.services === 'string' ? c.services.split(',') : (c.services || []),
          movieCount: c.movie_count || 0,
          latitude: c.latitude,
          longitude: c.longitude
        }))
        if (this.page === 1) {
          this.cinemaList = list
        } else {
          this.cinemaList = [...this.cinemaList, ...list]
        }
        this.total = res.total || 0
      } catch (e) {
        uni.showToast({ title: '加载失败', icon: 'none' })
      } finally {
        this.loading = false
        this.isLoading = false
      }
    },
    loadMore() {
      if (this.isLoading || !this.hasMore) return
      this.isLoading = true
      this.page++
      this.loadCinemas()
    },
    onMarkerTap(e) {
      const id = e.markerId || e.detail.markerId
      this.selectedCinema = this.cinemaList.find(c => c.id === id) || null
    }
  }
}
</script>

<style lang="scss" scoped>
.page-cinema {
  min-height: 100vh;
  background: $page-bg;
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.cinema-navbar {
  background: #FFFFFF;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}
.navbar-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  padding: 0 30rpx;
}
.navbar-title {
  font-size: 36rpx;
  font-weight: bold;
  color: $text-primary;
}
.navbar-right {
  padding: 10rpx;
}
.search-icon {
  width: 44rpx;
  height: 44rpx;
}
.view-toggle {
  display: flex;
  background: #FFFFFF;
  padding: 16rpx 30rpx;
  border-bottom: 1rpx solid $card-border;
}
.toggle-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12rpx 0;
  margin: 0 10rpx;
  border-radius: $radius-tag;
  transition: all 0.3s;
}
.toggle-item.active {
  background: rgba($brand-pink, 0.1);
}
.toggle-text {
  font-size: 26rpx;
  color: $text-secondary;
}
.toggle-item.active .toggle-text {
  color: $brand-pink;
  font-weight: bold;
}
.cinema-list {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.cinema-scroll {
  flex: 1;
}
.cinema-list-content {
  padding: 20rpx $page-padding;
}
.list-bottom {
  padding: 30rpx 0;
  text-align: center;
}
.bottom-text {
  font-size: 24rpx;
  color: $text-tertiary;
}
.cinema-map {
  position: relative;
  flex: 1;
}
.map-container {
  width: 100%;
  height: 100vh;
}
.map-card {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx $page-padding;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.08);
}
</style>
