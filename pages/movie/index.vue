﻿﻿﻿﻿﻿﻿﻿﻿<template>
  <view class="page-movie">
    <HomeNavbar :city="city" :isSticky="isNavbarSticky" @cityTap="showCityPicker" @relocate="relocate" />
    <scroll-view 
      scroll-y 
      class="movie-scroll" 
      @scroll="onScroll" 
      refresher-enabled 
      :refresher-triggered="isRefreshing" 
      @refresherrefresh="onRefresh"
      :refresher-background="'transparent'"
    >
      <view class="navbar-placeholder" :style="{ height: navbarHeight + 'px' }" v-if="isNavbarSticky"></view>
      
      <!-- Banner Section -->
      <view class="banner-section">
        <swiper 
          class="banner-swiper" 
          autoplay 
          circular 
          :interval="4000" 
          indicator-dots 
          indicator-color="rgba(255,255,255,0.3)" 
          indicator-active-color="#FFFFFF"
          easing-function="easeOutCubic"
        >
          <swiper-item v-for="(banner, idx) in banners" :key="idx">
            <view class="banner-item" @tap="onBannerTap(banner)">
              <image 
                class="banner-image" 
                :src="banner.image" 
                mode="aspectFill" 
                lazy-load 
              />
              <view class="banner-overlay"></view>
            </view>
          </swiper-item>
        </swiper>
      </view>

      <!-- Feature Grid -->
      <view class="feature-section">
        <view class="feature-grid">
          <view 
            class="feature-item" 
            v-for="(item, idx) in features" 
            :key="idx" 
            @tap="onFeatureTap(item)"
            :hover-class="'feature-item-hover'"
          >
            <view class="feature-icon-wrap">
              <image class="feature-icon" :src="item.icon" mode="aspectFit" lazy-load />
            </view>
            <text class="feature-label">{{ item.label }}</text>
          </view>
        </view>
      </view>

      <!-- Now Playing Section -->
      <view class="section section-movie">
        <view class="section-header">
          <view class="section-title-wrap">
            <view class="section-title-decor"></view>
            <text class="section-title">正在热映</text>
          </view>
          <view class="section-more" @tap="goMovieList('now_playing')" hover-class="more-hover">
            <text class="more-text">全部</text>
            <text class="more-arrow">›</text>
          </view>
        </view>
        <scroll-view scroll-x class="movie-scroll-x" enhanced :show-scrollbar="false">
          <view class="movie-list-x">
            <view 
              v-for="(movie, idx) in nowPlayingList" 
              :key="movie.id" 
              class="movie-card-wrapper"
              :style="{ animationDelay: idx * 0.05 + 's' }"
            >
              <HotMovieCard :movie="movie" />
            </view>
          </view>
        </scroll-view>
      </view>

      <!-- Coming Soon Section -->
      <view class="section section-movie">
        <view class="section-header">
          <view class="section-title-wrap">
            <view class="section-title-decor decor-orange"></view>
            <text class="section-title">即将上映</text>
          </view>
          <view class="section-more" @tap="goMovieList('coming_soon')" hover-class="more-hover">
            <text class="more-text">全部</text>
            <text class="more-arrow">›</text>
          </view>
        </view>
        <scroll-view scroll-x class="movie-scroll-x" enhanced :show-scrollbar="false">
          <view class="movie-list-x">
            <view 
              v-for="(movie, idx) in comingSoonList" 
              :key="movie.id" 
              class="movie-card-wrapper"
              :style="{ animationDelay: idx * 0.05 + 's' }"
            >
              <ComingMovieCard :movie="movie" :isWished="movie.isWished" @wish="onWish" />
            </view>
          </view>
        </scroll-view>
      </view>

      <!-- Interactive Section -->
      <view class="section section-interactive">
        <view class="section-header">
          <view class="section-title-wrap">
            <view class="section-title-decor decor-yellow"></view>
            <text class="section-title">影视互动</text>
          </view>
        </view>
        <view class="interactive-area">
          <view 
            class="interactive-card" 
            v-for="(item, idx) in interactiveList" 
            :key="idx" 
            @tap="onInteractiveTap(item)"
            hover-class="interactive-card-hover"
          >
            <view class="interactive-cover-wrap">
              <image class="interactive-cover" :src="item.cover" mode="aspectFill" lazy-load />
              <view class="interactive-cover-overlay">
                <text class="play-icon">▶</text>
              </view>
            </view>
            <view class="interactive-info">
              <text class="interactive-title text-ellipsis">{{ item.title }}</text>
              <text class="interactive-desc text-ellipsis">{{ item.desc }}</text>
              <view class="interactive-tag">
                <text class="tag-text">幕后花絮</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- Recommendation Section -->
      <view class="section section-recommend">
        <view class="section-header">
          <view class="section-title-wrap">
            <view class="section-title-decor decor-pink"></view>
            <text class="section-title">精选推荐</text>
          </view>
          <view class="section-refresh" @tap="refreshRecommend" hover-class="refresh-hover">
            <text class="refresh-icon">⟳</text>
            <text class="refresh-text">换一换</text>
          </view>
        </view>
        <view class="recommend-list">
          <view 
            v-for="(movie, idx) in recommendList" 
            :key="movie.id" 
            class="recommend-item"
            :style="{ animationDelay: idx * 0.1 + 's' }"
          >
            <MovieListCard :movie="movie" :isWished="movie.isWished" @wish="onWish" />
          </view>
        </view>
      </view>

      <!-- Bottom Safe Area -->
      <view class="bottom-space"></view>
    </scroll-view>
  </view>
</template>

<script>
import HomeNavbar from '@/components/common/HomeNavbar.vue'
import HotMovieCard from '@/components/movie/HotMovieCard.vue'
import ComingMovieCard from '@/components/movie/ComingMovieCard.vue'
import MovieListCard from '@/components/movie/MovieListCard.vue'
import { getBanners, getHotMovies, getComingMovies } from '@/api/modules/home'
import { toggleWish } from '@/api/modules/movie'
import { resolveUrl } from '@/utils/request'

export default {
  components: { HomeNavbar, HotMovieCard, ComingMovieCard, MovieListCard },
  data() {
    return {
      city: '重庆市',
      isNavbarSticky: false,
      isRefreshing: false,
      loading: false,
      navbarHeight: 0,
      banners: [],
      features: [
        { icon: '/static/icons/icon_电影购票.png', label: '电影购票', path: '/pages/movie/list' },
        { icon: '/static/icons/icon_附近影院.png', label: '附近影院', path: '/pages/cinema/index' },
        { icon: '/static/icons/icon_特惠活动.png', label: '特惠活动', path: '' },
        { icon: '/static/icons/icon_票房榜单.png', label: '票房榜单', path: '' },
        { icon: '/static/icons/icon_预告片.png', label: '预告片', path: '' },
        { icon: '/static/icons/icon_每日签到.png', label: '每日签到', path: '' },
        { icon: '/static/icons/icon_会员中心.png', label: '会员中心', path: '' },
        { icon: '/static/icons/icon_影视周边.png', label: '影视周边', path: '' }
      ],
      nowPlayingList: [],
      comingSoonList: [],
      interactiveList: [
        { cover: '/static/still_photos/飞驰人生3_剧照1.jpg', title: '飞驰人生3幕后花絮', desc: '揭秘沈腾赛车训练全过程' },
        { cover: '/static/still_photos/惊蛰无声_剧照1.jpg', title: '惊蛰无声角色解析', desc: '易烊千玺挑战谍战新高度' }
      ],
      recommendList: []
    }
  },
  onLoad() {
    this.calcHeight()
    this.loadHomeData()
  },
  methods: {
    calcHeight() {
      let statusBarHeight = 20
      try {
        const windowInfo = uni.getWindowInfo()
        statusBarHeight = windowInfo.statusBarHeight || 20
      } catch (e) {
        statusBarHeight = uni.getWindowInfo()?.statusBarHeight || 20
      }
      this.navbarHeight = statusBarHeight + 44
    },
    onScroll(e) {
      this.isNavbarSticky = e.detail.scrollTop > this.navbarHeight
    },
    async onRefresh() {
      this.isRefreshing = true
      await this.loadHomeData()
      this.isRefreshing = false
    },
    showCityPicker() {
      uni.showToast({ title: '城市选择功能开发中', icon: 'none' })
    },
    relocate() {
      uni.showToast({ title: '正在重新定位...', icon: 'none' })
    },
    onBannerTap(banner) {
      if (banner.link) {
        uni.navigateTo({ url: banner.link })
      }
    },
    onFeatureTap(item) {
      if (item.path) {
        const tabBarPages = ['/pages/movie/index', '/pages/cinema/index', '/pages/discover/index', '/pages/mine/index']
        if (tabBarPages.includes(item.path)) {
          uni.switchTab({ url: item.path })
        } else {
          uni.navigateTo({ url: item.path })
        }
      } else {
        uni.showToast({ title: `${item.label}功能开发中`, icon: 'none' })
      }
    },
    goMovieList(type) {
      uni.navigateTo({ url: `/pages/movie/list?type=${type}` })
    },
    async loadHomeData() {
      this.loading = true
      try {
        const [bannerRes, hotRes, comingRes] = await Promise.all([
          getBanners(),
          getHotMovies(),
          getComingMovies()
        ])
        this.banners = (bannerRes.list || bannerRes || []).map(b => ({
          id: b.id,
          image: resolveUrl(b.image_url),
          link: b.link_value || '',
          linkType: b.link_type
        }))
        this.nowPlayingList = (hotRes.list || hotRes || []).map(m => this.mapMovie(m))
        this.comingSoonList = (comingRes.list || comingRes || []).map(m => this.mapMovie(m))
        this.refreshRecommend()
      } catch (e) {
        uni.showToast({ title: '加载失败，请重试', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    mapMovie(m) {
      return {
        id: m.id,
        title: m.title,
        poster: resolveUrl(m.poster_url),
        rating: m.rating || 0,
        duration: m.duration,
        releaseDate: m.release_date,
        genres: typeof m.genres === 'string' ? m.genres.split(',') : (m.genres || []),
        status: m.status === 1 ? 'now_playing' : m.status === 2 ? 'coming_soon' : 'now_playing',
        wishCount: m.wish_count || 0,
        isWished: m.is_wished || false,
        synopsis: m.synopsis || ''
      }
    },
    async onWish(movie) {
      try {
        const action = movie.isWished ? 'remove' : 'add'
        await toggleWish(movie.id, { action })
        const updateList = (list) => {
          const idx = list.findIndex(m => m.id === movie.id)
          if (idx > -1) {
            list[idx].isWished = !list[idx].isWished
            list[idx].wishCount += list[idx].isWished ? 1 : -1
          }
        }
        updateList(this.comingSoonList)
        updateList(this.recommendList)
        uni.showToast({ title: action === 'add' ? '已标记想看' : '已取消想看', icon: 'none' })
      } catch (e) {
        uni.showToast({ title: '操作失败', icon: 'none' })
      }
    },
    onInteractiveTap(item) {
      uni.showToast({ title: '互动详情开发中', icon: 'none' })
    },
    refreshRecommend() {
      const all = [...this.nowPlayingList, ...this.comingSoonList]
      this.recommendList = all.sort(() => Math.random() - 0.5).slice(0, 3)
    }
  }
}
</script>

<style lang="scss" scoped>
.page-movie {
  min-height: 100vh;
  background: $page-bg;
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.movie-scroll {
  width: 100%;
  flex: 1;
}

.navbar-placeholder {
  width: 100%;
}

// ========================================
// Banner Section
// ========================================
.banner-section {
  padding: 16rpx 0 0;
}

.banner-swiper {
  height: 320rpx;
  overflow: hidden;
}

.banner-item {
  position: relative;
  width: 100%;
  height: 100%;
}

.banner-image {
  width: 100%;
  height: 100%;
}

.banner-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60%;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.3), transparent);
  pointer-events: none;
}

// ========================================
// Feature Section
// ========================================
.feature-section {
  padding: 32rpx $page-padding;
  background: $card-bg;
  margin-top: 24rpx;
}

.feature-grid {
  display: flex;
  flex-wrap: wrap;
  margin: -8rpx;
}

.feature-item {
  width: 25%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8rpx;
  box-sizing: border-box;
  transition: transform 0.2s ease;
}

.feature-item-hover {
  transform: scale(0.95);
}

.feature-icon-wrap {
  width: 96rpx;
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, rgba(249, 119, 166, 0.1), rgba(255, 140, 0, 0.1));
  border-radius: 24rpx;
  margin-bottom: 12rpx;
  transition: all 0.3s ease;
}

.feature-item:active .feature-icon-wrap {
  transform: scale(0.9);
  background: linear-gradient(135deg, rgba(249, 119, 166, 0.2), rgba(255, 140, 0, 0.2));
}

.feature-icon {
  width: 56rpx;
  height: 56rpx;
}

.feature-label {
  font-size: 24rpx;
  color: $text-primary;
  font-weight: 500;
}

// ========================================
// Section Common Styles
// ========================================
.section {
  margin-top: 24rpx;
  background: $card-bg;
  padding: 28rpx 0;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 $page-padding;
  margin-bottom: 24rpx;
}

.section-title-wrap {
  display: flex;
  align-items: center;
}

.section-title-decor {
  width: 6rpx;
  height: 32rpx;
  background: $gradient-buy-btn;
  border-radius: 3rpx;
  margin-right: 16rpx;
  
  &.decor-orange {
    background: $brand-orange;
  }
  
  &.decor-yellow {
    background: $brand-yellow;
  }
  
  &.decor-pink {
    background: $brand-pink;
  }
}

.section-title {
  font-size: 34rpx;
  font-weight: bold;
  color: $text-primary;
  letter-spacing: 1rpx;
}

.section-more {
  display: flex;
  align-items: center;
  padding: 8rpx 16rpx;
  border-radius: 24rpx;
  transition: background 0.2s ease;
}

.more-hover {
  background: rgba(249, 119, 166, 0.1);
}

.more-text {
  font-size: 26rpx;
  color: $text-tertiary;
}

.more-arrow {
  font-size: 32rpx;
  color: $text-tertiary;
  margin-left: 4rpx;
  font-weight: 300;
}

// ========================================
// Movie Scroll Section
// ========================================
.movie-scroll-x {
  white-space: nowrap;
}

.movie-list-x {
  display: flex;
  flex-direction: row;
  padding: 0 $page-padding;
}

.movie-card-wrapper {
  animation: fadeInUp 0.4s ease forwards;
  opacity: 0;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

// ========================================
// Interactive Section
// ========================================
.interactive-area {
  padding: 0 $page-padding;
}

.interactive-card {
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-bottom: 20rpx;
  padding: 20rpx;
  background: linear-gradient(135deg, #FAFAFA, #F5F5F5);
  border-radius: $radius-card;
  transition: all 0.3s ease;
  overflow: hidden;
}

.interactive-card-hover {
  transform: scale(0.98);
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
}

.interactive-cover-wrap {
  position: relative;
  width: 200rpx;
  height: 130rpx;
  border-radius: $radius-tag;
  flex-shrink: 0;
  overflow: hidden;
}

.interactive-cover {
  width: 100%;
  height: 100%;
}

.interactive-cover-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.interactive-card:active .interactive-cover-overlay {
  opacity: 1;
}

.play-icon {
  font-size: 40rpx;
  color: #FFFFFF;
}

.interactive-info {
  flex: 1;
  margin-left: 24rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.interactive-title {
  font-size: 30rpx;
  font-weight: bold;
  color: $text-primary;
  line-height: 1.4;
}

.interactive-desc {
  font-size: 24rpx;
  color: $text-secondary;
  margin-top: 8rpx;
  line-height: 1.4;
}

.interactive-tag {
  margin-top: 12rpx;
  display: inline-flex;
}

.tag-text {
  font-size: 20rpx;
  color: $brand-pink;
  background: rgba(249, 119, 166, 0.1);
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
}

// ========================================
// Recommendation Section
// ========================================
.section-recommend {
  padding-bottom: 16rpx;
}

.section-refresh {
  display: flex;
  align-items: center;
  padding: 8rpx 20rpx;
  background: rgba(249, 119, 166, 0.08);
  border-radius: 24rpx;
  transition: all 0.3s ease;
}

.refresh-hover {
  background: rgba(249, 119, 166, 0.15);
  transform: scale(0.95);
}

.refresh-icon {
  font-size: 28rpx;
  color: $brand-pink;
  margin-right: 8rpx;
}

.refresh-text {
  font-size: 24rpx;
  color: $brand-pink;
  font-weight: 500;
}

.recommend-list {
  padding: 0 $page-padding;
}

.recommend-item {
  animation: fadeInRight 0.5s ease forwards;
  opacity: 0;
}

@keyframes fadeInRight {
  from {
    opacity: 0;
    transform: translateX(30rpx);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

// ========================================
// Bottom Space
// ========================================
.bottom-space {
  height: 40rpx;
}
</style>
