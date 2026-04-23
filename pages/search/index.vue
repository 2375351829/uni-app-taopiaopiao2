<template>
  <view class="page-search">
    <view class="search-header" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="header-bar">
        <image class="back-btn" src="/static/icons/btn_返回.png" mode="aspectFit" @tap="goBack" />
        <view class="search-bar-wrap">
          <SearchBox placeholder="搜索影片、影院" :focus="true" :value="keyword" @input="keyword = $event" @confirm="doSearch" />
        </view>
      </view>
    </view>

    <view v-if="!hasSearched" class="search-suggest">
      <view class="suggest-section" v-if="searchHistory.length">
        <view class="suggest-header">
          <text class="suggest-title">搜索历史</text>
          <text class="suggest-clear" @tap="clearHistory">清除</text>
        </view>
        <view class="suggest-tags">
          <view class="tag-item" v-for="(h, idx) in searchHistory" :key="idx" @tap="keyword = h; doSearch()">
            <text class="tag-text">{{ h }}</text>
          </view>
        </view>
      </view>
      <view class="suggest-section">
        <text class="suggest-title">热门搜索</text>
        <view class="suggest-tags">
          <view class="tag-item" v-for="(h, idx) in hotSearches" :key="idx" @tap="keyword = h; doSearch()">
            <text class="tag-text">{{ h }}</text>
          </view>
        </view>
      </view>
    </view>

    <view v-else class="search-result">
      <view class="result-tabs">
        <view class="result-tab" :class="{ active: resultTab === 'movie' }" @tap="resultTab = 'movie'"><text class="tab-text">影片</text></view>
        <view class="result-tab" :class="{ active: resultTab === 'cinema' }" @tap="resultTab = 'cinema'"><text class="tab-text">影院</text></view>
      </view>
      <scroll-view scroll-y class="result-scroll">
        <view v-if="resultTab === 'movie'" class="result-list">
          <MovieListCard v-for="m in movieResults" :key="m.id" :movie="m" />
        </view>
        <view v-else class="result-list">
          <CinemaCard v-for="c in cinemaResults" :key="c.id" :cinema="c" />
        </view>
        <EmptyState v-if="(resultTab === 'movie' && !movieResults.length) || (resultTab === 'cinema' && !cinemaResults.length)" text="未找到相关结果" />
      </scroll-view>
    </view>
  </view>
</template>

<script>
import SearchBox from '@/components/common/SearchBox.vue'
import MovieListCard from '@/components/movie/MovieListCard.vue'
import CinemaCard from '@/components/cinema/CinemaCard.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { searchMovie } from '@/api/modules/movie'
import { getCinemaList } from '@/api/modules/cinema'
import { resolveUrl } from '@/utils/request'
export default {
  components: { SearchBox, MovieListCard, CinemaCard, EmptyState },
  data() {
    return {
      statusBarHeight: 20,
      keyword: '', hasSearched: false, resultTab: 'movie',
      searchHistory: uni.getStorageSync('searchHistory') || [],
      hotSearches: ['飞驰人生3', '惊蛰无声', '镖人', 'CGV影城', 'IMAX', '寒战'],
      movieResults: [], cinemaResults: [],
      allCinemas: [],
      isLoading: false,
      page: 1, pageSize: 10, movieTotal: 0,
      loading: false
    }
  },
  onLoad() {
    this.statusBarHeight = uni.getWindowInfo()?.statusBarHeight || 20
  },
  methods: {
    goBack() { uni.navigateBack() },
    async doSearch() {
      if (!this.keyword.trim()) return
      this.hasSearched = true
      this.loading = true
      this.page = 1
      if (!this.searchHistory.includes(this.keyword)) {
        this.searchHistory.unshift(this.keyword)
        if (this.searchHistory.length > 10) this.searchHistory.pop()
        uni.setStorageSync('searchHistory', this.searchHistory)
      }
      try {
        const movieRes = await searchMovie({ keyword: this.keyword, page: this.page, pageSize: this.pageSize })
        const movieList = (movieRes.list || movieRes || []).map(m => ({
          id: m.id,
          title: m.title,
          poster: resolveUrl(m.poster_url),
          rating: m.rating || 0,
          duration: m.duration,
          genres: typeof m.genres === 'string' ? m.genres.split(',') : (m.genres || []),
          status: m.status === 1 ? 'now_playing' : m.status === 2 ? 'coming_soon' : 'now_playing'
        }))
        this.movieResults = movieList
        this.movieTotal = movieRes.total || 0
        if (!this.allCinemas.length) {
          try {
            const cinemaRes = await getCinemaList()
            this.allCinemas = (cinemaRes.list || cinemaRes || []).map(c => ({
              id: c.id,
              name: c.name,
              cover: resolveUrl(c.cover_url),
              rating: c.rating || 0,
              address: c.address,
              distance: c.distance || 0,
              tags: typeof c.services === 'string' ? c.services.split(',') : (c.services || []),
              movieCount: c.movie_count || 0
            }))
          } catch (e) {
            this.allCinemas = []
          }
        }
        const kw = this.keyword.toLowerCase()
        this.cinemaResults = this.allCinemas.filter(c =>
          c.name.toLowerCase().includes(kw) || c.address.toLowerCase().includes(kw)
        )
      } catch (e) {
        uni.showToast({ title: '搜索失败', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    clearHistory() {
      this.searchHistory = []
      uni.removeStorageSync('searchHistory')
    }
  }
}
</script>

<style lang="scss" scoped>
.page-search {
  height: 100vh;
  background: $page-bg;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.search-header {
  background: $card-bg;
  flex-shrink: 0;
  padding: 0 $page-padding 16rpx;
}
.header-bar {
  display: flex;
  align-items: center;
  height: 88rpx;
  padding: 0 $page-padding;
}
.back-btn {
  width: 48rpx;
  height: 48rpx;
  flex-shrink: 0;
  margin-right: 16rpx;
}
.search-bar-wrap {
  flex: 1;
}
.search-suggest {
  flex: 1;
  overflow: auto;
  padding: 20rpx $page-padding;
}
.suggest-section { margin-bottom: 30rpx; }
.suggest-header { display: flex; justify-content: space-between; margin-bottom: 16rpx; }
.suggest-title { font-size: 28rpx; font-weight: bold; color: $text-primary; }
.suggest-clear { font-size: 24rpx; color: $text-tertiary; }
.suggest-tags { display: flex; flex-wrap: wrap; }
.tag-item { padding: 12rpx 24rpx; background: $card-bg; border-radius: $radius-tag; margin: 0 16rpx 16rpx 0; }
.tag-text { font-size: 26rpx; color: $text-secondary; }
.search-result {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.result-tabs { display: flex; background: $card-bg; border-bottom: 1rpx solid $card-border; flex-shrink: 0; }
.result-tab { flex: 1; display: flex; justify-content: center; padding: 24rpx 0; }
.result-tab.active { border-bottom: 4rpx solid $brand-pink; }
.tab-text { font-size: 28rpx; color: $text-secondary; }
.result-tab.active .tab-text { color: $brand-pink; font-weight: bold; }
.result-scroll { flex: 1; width: 100%; }
.result-list { padding: 0 $page-padding; }
</style>
