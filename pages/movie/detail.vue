﻿﻿﻿﻿﻿﻿﻿<template>
  <view class="page-movie-detail">
    <view class="detail-header" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="header-bar">
        <image class="back-btn" src="/static/icons/btn_返回.png" mode="aspectFit" @tap="goBack" />
        <text class="header-title text-ellipsis">{{ movie.title }}</text>
        <image class="share-btn" src="/static/icons/btn_分享.png" mode="aspectFit" @tap="onShare" />
      </view>
    </view>

    <scroll-view scroll-y class="detail-scroll">
      <view class="movie-hero">
        <image class="hero-poster" :src="movie.poster" mode="aspectFill" lazy-load />
        <view class="hero-overlay">
          <view class="hero-info">
            <text class="hero-title">{{ movie.title }}</text>
            <view class="hero-rating" v-if="movie.rating > 0">
              <text class="rating-score">{{ Number(movie.rating).toFixed(1) }}</text>
              <text class="rating-label">分</text>
            </view>
            <text class="hero-meta">{{ movie.duration }} | {{ (movie.genres || []).join(' / ') }}</text>
            <text class="hero-date">{{ movie.releaseDate }} 上映</text>
          </view>
        </view>
      </view>

      <view class="action-bar">
        <view class="wish-btn" :class="{ 'wished': isWished }" @tap="toggleWish">
          <text class="wish-icon">{{ isWished ? '❤️' : '🤍' }}</text>
          <text class="wish-text">{{ isWished ? '已想看' : '想看' }}</text>
        </view>
        <GradientButton v-if="movie.status === 'now_playing'" text="立即购票" type="buy" height="80rpx" fontSize="30rpx" width="400rpx" @tap="goBuy" />
        <GradientButton v-else :text="isWished ? '已想看' : '标记想看'" :type="isWished ? 'buy' : 'wish'" height="80rpx" fontSize="30rpx" width="400rpx" @tap="toggleWish" />
      </view>

      <view class="section-card">
        <text class="card-title">剧情简介</text>
        <view class="synopsis-wrap">
          <text class="synopsis-text" :class="{ 'expanded': synopsisExpanded }">{{ movie.synopsis }}</text>
          <text class="expand-btn" v-if="movie.synopsis && movie.synopsis.length > 100" @tap="synopsisExpanded = !synopsisExpanded">{{ synopsisExpanded ? '收起' : '展开' }}</text>
        </view>
      </view>

      <view class="section-card">
        <text class="card-title">演职人员</text>
        <scroll-view scroll-x class="cast-scroll" enhanced :show-scrollbar="false">
          <view class="cast-list">
            <view class="cast-item" v-for="(person, idx) in castList" :key="idx">
              <image class="cast-avatar" :src="person.avatar" mode="aspectFill" lazy-load />
              <text class="cast-name text-ellipsis">{{ person.name }}</text>
              <text class="cast-role text-ellipsis">{{ person.role }}</text>
            </view>
          </view>
        </scroll-view>
      </view>

      <view class="section-card" v-if="movie.stills && movie.stills.length">
        <text class="card-title">剧照</text>
        <scroll-view scroll-x class="still-scroll" enhanced :show-scrollbar="false">
          <view class="still-list">
            <image class="still-img" v-for="(still, idx) in movie.stills" :key="idx" :src="still" mode="aspectFill" lazy-load @tap="previewStill(idx)" />
          </view>
        </scroll-view>
      </view>

      <view class="section-card">
        <text class="card-title">用户短评</text>
        <view class="review-list" v-if="reviews.length">
          <view class="review-item" v-for="(review, idx) in reviews" :key="idx">
            <view class="review-header">
              <image class="reviewer-avatar" :src="review.avatar || '/static/logo.png'" mode="aspectFill" lazy-load />
              <view class="reviewer-info">
                <text class="reviewer-name">{{ review.nickname }}</text>
                <text class="review-rating">{{ Number(review.rating).toFixed(1) }}分</text>
              </view>
            </view>
            <text class="review-content">{{ review.content }}</text>
            <text class="review-time">{{ review.time }}</text>
          </view>
        </view>
        <EmptyState v-else text="暂无短评" />
      </view>

      <view class="bottom-space"></view>
    </scroll-view>
  </view>
</template>

<script>
import GradientButton from '@/components/common/GradientButton.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { getMovieDetail, toggleWish, getMovieReviews } from '@/api/modules/movie'
import { resolveUrl } from '@/utils/request'

export default {
  components: { GradientButton, EmptyState },
  data() {
    return {
      statusBarHeight: 20,
      movieId: 0,
      isWished: false,
      synopsisExpanded: false,
      loading: false,
      movie: {
        id: 0, title: '', poster: '', rating: 0,
        duration: '', genres: [], releaseDate: '',
        status: 'now_playing', synopsis: '',
        stills: []
      },
      castList: [],
      reviews: []
    }
  },
  onLoad(options) {
    this.statusBarHeight = uni.getWindowInfo()?.statusBarHeight || 20
    if (options.id) {
      this.movieId = options.id
      this.loadMovieDetail(options.id)
    }
  },
  methods: {
    goBack() {
      uni.navigateBack()
    },
    onShare() {
      uni.showToast({ title: '分享功能开发中', icon: 'none' })
    },
    goBuy() {
      uni.navigateTo({ url: `/pages/seat/select-cinema?movieId=${this.movie.id}` })
    },
    async loadMovieDetail(id) {
      this.loading = true
      try {
        const res = await getMovieDetail(id)
        this.movie = {
          id: res.id,
          title: res.title,
          poster: resolveUrl(res.poster_url),
          rating: res.rating || 0,
          duration: res.duration,
          genres: typeof res.genres === 'string' ? res.genres.split(',') : (res.genres || []),
          releaseDate: res.release_date,
          status: res.status === 1 ? 'now_playing' : res.status === 2 ? 'coming_soon' : 'now_playing',
          synopsis: res.synopsis || '',
          stills: (res.images || []).filter(img => img.type === 2).map(img => resolveUrl(img.image_url))
        }
        this.isWished = res.is_wished || false
        const directors = (res.directors || []).map(d => ({
          avatar: d.avatar || '',
          name: d.name,
          role: '导演'
        }))
        const actors = (res.actors || []).map(a => ({
          avatar: a.avatar || '',
          name: a.name,
          role: a.role || '主演'
        }))
        this.castList = [...directors, ...actors]
        this.loadReviews(id)
      } catch (e) {
        uni.showToast({ title: '加载失败', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    async loadReviews(id) {
      try {
        const res = await getMovieReviews(id)
        this.reviews = (res.list || res || []).map(r => ({
          nickname: r.nickname || r.user_nickname || '',
          avatar: r.avatar || '',
          rating: r.rating || 0,
          content: r.content,
          time: r.created_at || r.time || ''
        }))
      } catch (e) {
        this.reviews = []
      }
    },
    async toggleWish() {
      try {
        const action = this.isWished ? 'remove' : 'add'
        await toggleWish(this.movieId, { action })
        this.isWished = !this.isWished
        uni.showToast({ title: this.isWished ? '已标记想看' : '已取消想看', icon: 'none' })
      } catch (e) {
        uni.showToast({ title: '操作失败', icon: 'none' })
      }
    },
    previewStill(idx) {
      uni.previewImage({ current: idx, urls: this.movie.stills })
    }
  }
}
</script>

<style lang="scss" scoped>
.page-movie-detail {
  min-height: 100vh;
  background: $page-bg;
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.detail-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: rgba(0, 0, 0, 0.3);
}
.header-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  padding: 0 24rpx;
}
.back-btn, .share-btn {
  width: 44rpx;
  height: 44rpx;
}
.header-title {
  flex: 1;
  text-align: center;
  font-size: 32rpx;
  font-weight: bold;
  color: #FFFFFF;
}
.detail-scroll {
  width: 100%;
  flex: 1;
}
.movie-hero {
  position: relative;
  height: 560rpx;
}
.hero-poster {
  width: 100%;
  height: 100%;
}
.hero-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
  padding: 60rpx 30rpx 30rpx;
}
.hero-info {
  display: flex;
  flex-direction: column;
}
.hero-title {
  font-size: 40rpx;
  font-weight: bold;
  color: #FFFFFF;
}
.hero-rating {
  display: flex;
  align-items: baseline;
  margin-top: 12rpx;
}
.rating-score {
  font-size: 44rpx;
  font-weight: bold;
  color: $brand-yellow;
}
.rating-label {
  font-size: 24rpx;
  color: $brand-yellow;
  margin-left: 4rpx;
}
.hero-meta {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.8);
  margin-top: 8rpx;
}
.hero-date {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.6);
  margin-top: 4rpx;
}
.action-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx $page-padding;
  background: $card-bg;
}
.wish-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 30rpx;
}
.wish-icon {
  font-size: 40rpx;
}
.wish-text {
  font-size: 22rpx;
  color: $text-secondary;
  margin-top: 4rpx;
}
.wished .wish-text {
  color: $brand-pink;
}
.section-card {
  background: $card-bg;
  margin-top: 20rpx;
  padding: 24rpx $page-padding;
}
.card-title {
  font-size: 30rpx;
  font-weight: bold;
  color: $text-primary;
  margin-bottom: 20rpx;
}
.synopsis-wrap {
  position: relative;
}
.synopsis-text {
  font-size: 26rpx;
  color: $text-secondary;
  line-height: 1.8;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}
.synopsis-text.expanded {
  display: block;
  -webkit-line-clamp: unset;
}
.expand-btn {
  font-size: 26rpx;
  color: $brand-pink;
  margin-top: 8rpx;
}
.cast-scroll {
  white-space: nowrap;
}
.cast-list {
  display: flex;
  flex-direction: row;
}
.cast-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 140rpx;
  margin-right: 20rpx;
  flex-shrink: 0;
}
.cast-avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
}
.cast-name {
  font-size: 24rpx;
  color: $text-primary;
  margin-top: 8rpx;
}
.cast-role {
  font-size: 20rpx;
  color: $text-tertiary;
  margin-top: 4rpx;
}
.still-scroll {
  white-space: nowrap;
}
.still-list {
  display: flex;
  flex-direction: row;
}
.still-img {
  width: 280rpx;
  height: 180rpx;
  border-radius: $radius-tag;
  margin-right: 16rpx;
  flex-shrink: 0;
}
.review-list {
  padding: 0;
}
.review-item {
  padding: 20rpx 0;
  border-bottom: 1rpx solid $card-border;
}
.review-item:last-child {
  border-bottom: none;
}
.review-header {
  display: flex;
  align-items: center;
}
.reviewer-avatar {
  width: 60rpx;
  height: 60rpx;
  border-radius: 50%;
  margin-right: 16rpx;
}
.reviewer-info {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.reviewer-name {
  font-size: 26rpx;
  color: $text-primary;
}
.review-rating {
  font-size: 26rpx;
  color: $brand-pink;
  font-weight: bold;
}
.review-content {
  font-size: 26rpx;
  color: $text-secondary;
  line-height: 1.6;
  margin-top: 12rpx;
}
.review-time {
  font-size: 22rpx;
  color: $text-tertiary;
  margin-top: 8rpx;
}
.bottom-space {
  height: 40rpx;
}
</style>
