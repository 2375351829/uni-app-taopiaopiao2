<template>
  <view class="page-coupons">
    <view class="coupon-header" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="header-bar">
        <image class="back-btn" src="/static/icons/btn_返回.png" mode="aspectFit" @tap="goBack" />
        <text class="header-title">优惠券</text>
        <view class="header-placeholder"></view>
      </view>
    </view>

    <view class="tab-bar">
      <view class="tab-item" :class="{ active: currentTab === 0 }" @tap="currentTab = 0"><text class="tab-text">可用</text></view>
      <view class="tab-item" :class="{ active: currentTab === 1 }" @tap="currentTab = 1"><text class="tab-text">已过期</text></view>
    </view>
    <scroll-view scroll-y class="coupon-scroll" @scrolltolower="loadMore">
      <view class="coupon-list">
        <view class="coupon-item" v-for="c in filteredCoupons" :key="c.id" :class="{ expired: c.expired }">
          <view class="coupon-left">
            <text class="coupon-value">{{ c.type === 1 ? '¥' + c.value : c.value + '折' }}</text>
            <text class="coupon-condition">{{ c.condition }}</text>
          </view>
          <view class="coupon-right">
            <text class="coupon-name">{{ c.name }}</text>
            <text class="coupon-date">{{ c.validDate }}</text>
          </view>
        </view>
      </view>
      <EmptyState v-if="!filteredCoupons.length" text="暂无优惠券" />
      <view class="list-bottom" v-if="filteredCoupons.length">
        <text class="bottom-text">{{ isLoading ? '加载中...' : hasMore ? '上拉加载更多' : '没有更多了' }}</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import EmptyState from '@/components/common/EmptyState.vue'
import { getMyCoupons } from '@/api/modules/coupon'
export default {
  components: { EmptyState },
  data() {
    return {
      statusBarHeight: 20,
      currentTab: 0, coupons: [], isLoading: false, loading: false,
      page: 1, pageSize: 10, total: 0
    }
  },
  computed: {
    hasMore() {
      return this.page * this.pageSize < this.total
    },
    filteredCoupons() { return this.currentTab === 0 ? this.coupons.filter(c => !c.expired) : this.coupons.filter(c => c.expired) }
  },
  onLoad() {
    this.statusBarHeight = uni.getWindowInfo()?.statusBarHeight || 20
    this.loadCoupons()
  },
  watch: {
    currentTab() { this.page = 1; this.loadCoupons() }
  },
  methods: {
    goBack() { uni.navigateBack() },
    async loadCoupons() {
      if (this.loading) return
      this.loading = true
      try {
        const status = this.currentTab === 0 ? 0 : 2
        const res = await getMyCoupons({ status, page: this.page, pageSize: this.pageSize })
        const list = (res.list || res || []).map(item => {
          const coupon = item.coupon || {}
          return {
            id: item.id,
            name: coupon.name || '',
            type: coupon.type || 1,
            value: coupon.value || 0,
            condition: coupon.min_amount > 0 ? `满${coupon.min_amount}可用` : '无门槛',
            validDate: coupon.valid_end || '',
            expired: item.status === 2
          }
        })
        if (this.page === 1) {
          this.coupons = list
        } else {
          this.coupons = [...this.coupons, ...list]
        }
        this.total = res.total || 0
      } catch (e) {
        if (this.page === 1) this.coupons = []
      } finally {
        this.loading = false
        this.isLoading = false
      }
    },
    loadMore() {
      if (this.isLoading || !this.hasMore) return
      this.isLoading = true
      this.page++
      this.loadCoupons()
    }
  }
}
</script>

<style lang="scss" scoped>
.page-coupons {
  min-height: 100vh;
  background: $page-bg;
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.coupon-header {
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
.tab-bar {
  display: flex;
  background: $card-bg;
  border-bottom: 1rpx solid $card-border;
  flex-shrink: 0;
}
.tab-item { flex: 1; display: flex; justify-content: center; padding: 24rpx 0; }
.tab-item.active { border-bottom: 4rpx solid $brand-pink; }
.tab-text { font-size: 26rpx; color: $text-secondary; }
.tab-item.active .tab-text { color: $brand-pink; font-weight: bold; }
.coupon-scroll { width: 100%; flex: 1; }
.coupon-list { padding: 20rpx $page-padding; }
.coupon-item { display: flex; background: $card-bg; border-radius: $radius-card; margin-bottom: 20rpx; overflow: hidden; box-shadow: $shadow-card; }
.coupon-item.expired { opacity: 0.5; }
.coupon-left { width: 200rpx; display: flex; flex-direction: column; align-items: center; justify-content: center; background: $gradient-buy-btn; padding: 24rpx; }
.expired .coupon-left { background: $text-tertiary; }
.coupon-value { font-size: 44rpx; font-weight: bold; color: #FFFFFF; }
.coupon-condition { font-size: 22rpx; color: rgba(255,255,255,0.8); margin-top: 4rpx; }
.coupon-right { flex: 1; padding: 24rpx; display: flex; flex-direction: column; justify-content: center; }
.coupon-name { font-size: 28rpx; font-weight: bold; color: $text-primary; }
.coupon-date { font-size: 22rpx; color: $text-tertiary; margin-top: 8rpx; }
.list-bottom { padding: 30rpx 0; text-align: center; }
.bottom-text { font-size: 24rpx; color: $text-tertiary; }
</style>
