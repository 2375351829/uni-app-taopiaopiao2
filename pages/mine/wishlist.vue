<template>
  <view class="page-wishlist">
    <view class="wish-header" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="header-bar">
        <image class="back-btn" src="/static/icons/btn_返回.png" mode="aspectFit" @tap="goBack" />
        <text class="header-title">想看列表</text>
        <view class="header-placeholder"></view>
      </view>
    </view>

    <scroll-view scroll-y class="wish-scroll">
      <view class="wish-list">
        <MovieListCard v-for="m in wishList" :key="m.id" :movie="m" @wish="removeWish" />
      </view>
      <EmptyState v-if="!wishList.length" text="暂无想看的电影" actionText="去发现" @action="goDiscover" />
    </scroll-view>
  </view>
</template>

<script>
import MovieListCard from '@/components/movie/MovieListCard.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { toggleWish } from '@/api/modules/movie'
export default {
  components: { MovieListCard, EmptyState },
  data() {
    return {
      statusBarHeight: 20,
      wishList: [],
      loading: false
    }
  },
  onLoad() {
    this.statusBarHeight = uni.getWindowInfo()?.statusBarHeight || 20
    this.loadWishList()
  },
  methods: {
    goBack() { uni.navigateBack() },
    loadWishList() {
      const list = uni.getStorageSync('wishList') || []
      this.wishList = list
    },
    async removeWish(movie) {
      try {
        await toggleWish(movie.id, { wish: false })
        this.wishList = this.wishList.filter(m => m.id !== movie.id)
        uni.setStorageSync('wishList', this.wishList)
        uni.showToast({ title: '已取消想看', icon: 'none' })
      } catch (e) {}
    },
    goDiscover() { uni.switchTab({ url: '/pages/discover/index' }) }
  }
}
</script>

<style lang="scss" scoped>
.page-wishlist {
  min-height: 100vh;
  background: $page-bg;
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.wish-header {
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
.wish-scroll {
  width: 100%;
  flex: 1;
}
.wish-list {
  padding: 0 $page-padding;
}
</style>
