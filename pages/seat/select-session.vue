<template>
  <view class="page-select-session">
    <view class="session-header" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="header-bar">
        <image class="back-btn" src="/static/icons/btn_返回.png" mode="aspectFit" @tap="goBack" />
        <text class="header-title text-ellipsis">{{ movieTitle }}</text>
        <view class="header-placeholder"></view>
      </view>
    </view>

    <view class="cinema-bar">
      <text class="cinema-name">{{ cinemaName }}</text>
    </view>

    <view class="date-bar">
      <scroll-view scroll-x class="date-scroll" enhanced :show-scrollbar="false">
        <view class="date-list">
          <view class="date-item" :class="{ active: currentDate === idx }" v-for="(d, idx) in dateList" :key="idx" @tap="currentDate = idx">
            <text class="date-week">{{ d.week }}</text>
            <text class="date-day">{{ d.day }}</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <scroll-view scroll-y class="session-scroll">
      <view class="session-list">
        <view class="session-item" v-for="session in sessionList" :key="session.id" @tap="goSelectSeat(session)">
          <view class="session-left">
            <text class="session-time">{{ session.showTime }}</text>
            <text class="session-end">{{ session.endTime }}散场</text>
          </view>
          <view class="session-center">
            <text class="session-hall">{{ session.hallName }}</text>
            <text class="session-lang">{{ session.languageVersion }}</text>
          </view>
          <view class="session-right">
            <text class="session-price">¥{{ session.price }}</text>
            <GradientButton text="选座" type="buy" height="52rpx" fontSize="24rpx" />
          </view>
        </view>
      </view>
      <EmptyState v-if="!sessionList.length && !loading" text="当日暂无排片" />
      <view class="loading-tip" v-if="loading">
        <text class="loading-text">加载中...</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import GradientButton from '@/components/common/GradientButton.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { getScheduleList } from '@/api/modules/schedule'

export default {
  components: { GradientButton, EmptyState },
  data() {
    return {
      statusBarHeight: 20,
      movieId: 0,
      cinemaId: 0,
      cinemaName: '',
      movieTitle: '',
      currentDate: 0,
      dateList: [],
      sessionList: [],
      loading: false
    }
  },
  watch: {
    currentDate() {
      this.loadSessions()
    }
  },
  onLoad(options) {
    this.statusBarHeight = uni.getWindowInfo()?.statusBarHeight || 20
    this.movieId = Number(options.movieId) || 0
    this.cinemaId = Number(options.cinemaId) || 0
    this.cinemaName = decodeURIComponent(options.cinemaName || '')
    this.movieTitle = decodeURIComponent(options.movieTitle || '')
    this.initDates()
  },
  methods: {
    goBack() { uni.navigateBack() },
    initDates() {
      const weeks = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      for (let i = 0; i < 7; i++) {
        const d = new Date()
        d.setDate(d.getDate() + i)
        this.dateList.push({
          week: i === 0 ? '今天' : i === 1 ? '明天' : weeks[d.getDay()],
          day: `${d.getMonth() + 1}/${d.getDate()}`,
          date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        })
      }
      this.loadSessions()
    },
    async loadSessions() {
      if (!this.movieId || !this.cinemaId) return
      this.loading = true
      this.sessionList = []
      try {
        const dateItem = this.dateList[this.currentDate]
        const data = await getScheduleList({ movieId: this.movieId, cinemaId: this.cinemaId, date: dateItem ? dateItem.date : '' })
        const rawList = Array.isArray(data) ? data : (data?.list || [])
        this.sessionList = rawList.map(s => ({
          id: s.id,
          showTime: s.show_time || '',
          endTime: s.end_time || '',
          hallName: s.hall?.name || '',
          languageVersion: s.language_version || '',
          price: Number(s.price) || 0
        }))
      } catch (e) {
        uni.showToast({ title: '获取场次失败', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    goSelectSeat(session) {
      uni.navigateTo({
        url: `/pages/seat/select-seat?movieId=${this.movieId}&cinemaId=${this.cinemaId}&cinemaName=${encodeURIComponent(this.cinemaName)}&sessionId=${session.id}&hallName=${encodeURIComponent(session.hallName)}&showTime=${encodeURIComponent(session.showTime)}&price=${session.price}&movieTitle=${encodeURIComponent(this.movieTitle)}`
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.page-select-session {
  min-height: 100vh;
  background: $page-bg;
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.session-header {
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
  font-size: 28rpx;
  font-weight: bold;
  color: $text-primary;
  flex: 1;
  text-align: center;
  margin: 0 20rpx;
}
.header-placeholder { width: 48rpx; }
.cinema-bar {
  background: $card-bg;
  padding: 0 $page-padding 16rpx;
  border-bottom: 1rpx solid $card-border;
}
.cinema-name {
  font-size: 24rpx;
  color: $text-secondary;
}
.date-bar {
  background: $card-bg;
  border-bottom: 1rpx solid $card-border;
  padding: 16rpx 0;
  flex-shrink: 0;
}
.date-scroll { white-space: nowrap; padding: 0 $page-padding; }
.date-list { display: flex; flex-direction: row; }
.date-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8rpx 28rpx;
  margin-right: 16rpx;
  border-radius: $radius-tag;
  flex-shrink: 0;
}
.date-item.active { background: rgba($brand-pink, 0.1); }
.date-week { font-size: 24rpx; color: $text-secondary; }
.date-day { font-size: 26rpx; color: $text-primary; margin-top: 4rpx; }
.date-item.active .date-week,
.date-item.active .date-day { color: $brand-pink; font-weight: bold; }
.session-scroll { width: 100%; flex: 1; }
.session-list { padding: 20rpx $page-padding; }
.session-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: $card-bg;
  border-radius: $radius-card;
  padding: 24rpx;
  margin-bottom: 16rpx;
  box-shadow: $shadow-card;
}
.session-left { display: flex; flex-direction: column; min-width: 120rpx; }
.session-time { font-size: 32rpx; font-weight: bold; color: $text-primary; }
.session-end { font-size: 22rpx; color: $text-tertiary; margin-top: 4rpx; }
.session-center { flex: 1; display: flex; flex-direction: column; margin-left: 24rpx; }
.session-hall { font-size: 26rpx; color: $text-primary; }
.session-lang { font-size: 22rpx; color: $text-tertiary; margin-top: 4rpx; }
.session-right { display: flex; flex-direction: column; align-items: flex-end; }
.session-price { font-size: 30rpx; font-weight: bold; color: $brand-pink; margin-bottom: 8rpx; }
.loading-tip { text-align: center; padding: 40rpx; }
.loading-text { font-size: 26rpx; color: $text-tertiary; }
</style>
