<template>
  <view class="page-movie-list">
    <view class="list-header" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="header-bar">
        <image class="back-btn" src="/static/icons/btn_返回.png" mode="aspectFit" @tap="goBack" />
        <text class="header-title text-ellipsis">电影列表</text>
        <view class="header-placeholder"></view>
      </view>
    </view>

    <view class="filter-bar">
      <scroll-view scroll-x class="genre-scroll" enhanced :show-scrollbar="false">
        <view class="genre-list">
          <view class="genre-item" :class="{ active: currentGenre === '' }" @tap="currentGenre = ''">
            <text class="genre-text">全部</text>
          </view>
          <view class="genre-item" :class="{ active: currentGenre === g }" v-for="g in genres" :key="g" @tap="currentGenre = g">
            <text class="genre-text">{{ g }}</text>
          </view>
        </view>
      </scroll-view>
      <view class="sort-bar">
        <view class="sort-item" :class="{ active: currentSort === s.value }" v-for="s in sortOptions" :key="s.value" @tap="currentSort = s.value">
          <text class="sort-text">{{ s.label }}</text>
        </view>
      </view>
    </view>

    <scroll-view scroll-y class="movie-scroll" @scrolltolower="loadMore">
      <view class="movie-list">
        <MovieListCard v-for="movie in filteredMovies" :key="movie.id" :movie="movie" @wish="onWish" />
      </view>
      <view class="list-bottom">
        <text class="bottom-text">{{ isLoading ? '加载中...' : hasMore ? '上拉加载更多' : '没有更多了' }}</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import MovieListCard from '@/components/movie/MovieListCard.vue'
import { getMovieList } from '@/api/modules/movie'
import { resolveUrl } from '@/utils/request'

export default {
  components: { MovieListCard },
  data() {
    return {
      statusBarHeight: 20,
      currentGenre: '',
      currentSort: 'hot',
      isLoading: false,
      loading: false,
      page: 1,
      pageSize: 10,
      total: 0,
      genres: ['动作', '喜剧', '科幻', '爱情', '悬疑', '动画', '战争', '剧情'],
      sortOptions: [
        { label: '热度', value: 'hot' },
        { label: '评分', value: 'rating' },
        { label: '时间', value: 'time' }
      ],
      movieList: []
    }
  },
  computed: {
    filteredMovies() {
      return this.movieList
    },
    hasMore() {
      return this.page * this.pageSize < this.total
    }
  },
  watch: {
    currentGenre() {
      this.page = 1
      this.loadMovies()
    },
    currentSort() {
      this.page = 1
      this.loadMovies()
    }
  },
  onLoad() {
    this.statusBarHeight = uni.getWindowInfo()?.statusBarHeight || 20
    this.loadMovies()
  },
  methods: {
    goBack() { uni.navigateBack() },
    async loadMovies() {
      this.loading = true
      try {
        const res = await getMovieList({
          genre: this.currentGenre,
          sort: this.currentSort,
          page: this.page,
          pageSize: this.pageSize
        })
        const list = (res.list || []).map(m => ({
          id: m.id,
          title: m.title,
          poster: resolveUrl(m.poster_url),
          rating: m.rating || 0,
          duration: m.duration,
          genres: typeof m.genres === 'string' ? m.genres.split(',') : (m.genres || []),
          releaseDate: m.release_date,
          status: m.status === 1 ? 'now_playing' : m.status === 2 ? 'coming_soon' : 'now_playing',
          wishCount: m.wish_count || 0,
          isWished: m.is_wished || false
        }))
        if (this.page === 1) {
          this.movieList = list
        } else {
          this.movieList = [...this.movieList, ...list]
        }
        this.total = res.total || 0
      } catch (e) {
        uni.showToast({ title: '加载失败', icon: 'none' })
      } finally {
        this.loading = false
        this.isLoading = false
      }
    },
    onWish(movie) {
      uni.showToast({ title: '操作成功', icon: 'none' })
    },
    loadMore() {
      if (this.isLoading || !this.hasMore) return
      this.isLoading = true
      this.page++
      this.loadMovies()
    }
  }
}
</script>

<style lang="scss" scoped>
.page-movie-list {
  min-height: 100vh;
  background: $page-bg;
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.list-header {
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
.filter-bar {
  background: $card-bg;
  padding: 16rpx 0;
  border-bottom: 1rpx solid $card-border;
}
.genre-scroll {
  white-space: nowrap;
  padding: 0 $page-padding;
}
.genre-list {
  display: flex;
  flex-direction: row;
}
.genre-item {
  padding: 8rpx 24rpx;
  margin-right: 16rpx;
  border-radius: $radius-tag;
  background: $page-bg;
  flex-shrink: 0;
}
.genre-item.active {
  background: rgba($brand-pink, 0.1);
}
.genre-text {
  font-size: 26rpx;
  color: $text-secondary;
}
.genre-item.active .genre-text {
  color: $brand-pink;
  font-weight: bold;
}
.sort-bar {
  display: flex;
  padding: 16rpx $page-padding 0;
}
.sort-item {
  margin-right: 40rpx;
}
.sort-text {
  font-size: 26rpx;
  color: $text-tertiary;
}
.sort-item.active .sort-text {
  color: $brand-pink;
  font-weight: bold;
}
.movie-scroll {
  width: 100%;
  flex: 1;
}
.movie-list {
  padding: 0 $page-padding;
}
.list-bottom {
  padding: 30rpx 0;
  text-align: center;
}
.bottom-text {
  font-size: 24rpx;
  color: $text-tertiary;
}
</style>
