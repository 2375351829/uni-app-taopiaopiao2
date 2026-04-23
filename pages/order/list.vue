<template>
  <view class="page-order-list">
    <view class="order-header" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="header-bar">
        <view class="header-left" @tap="goBack">
          <image class="header-back" src="/static/icons/btn_返回.png" mode="aspectFit" />
        </view>
        <text class="header-title">我的订单</text>
        <view class="header-right"></view>
      </view>
    </view>

    <view class="tab-bar">
      <view class="tab-item" :class="{ active: currentTab === idx }" v-for="(tab, idx) in tabs" :key="idx" @tap="currentTab = idx">
        <text class="tab-text">{{ tab }}</text>
      </view>
    </view>
    <scroll-view scroll-y class="order-scroll" @scrolltolower="loadMore">
      <view class="order-list">
        <view class="order-item" v-for="order in filteredOrders" :key="order.id" @tap="goDetail(order)">
          <view class="order-top">
            <text class="order-cinema">{{ order.cinemaName }}</text>
            <TagLabel :text="statusText(order.status)" :type="'status-' + order.statusKey" size="small" />
          </view>
          <view class="order-main">
            <image class="order-poster" :src="order.poster" mode="aspectFill" lazy-load />
            <view class="order-info">
              <text class="order-movie">{{ order.movieTitle }}</text>
              <text class="order-session">{{ order.showTime }} | {{ order.hallName }}</text>
              <text class="order-seats">{{ order.seats }}</text>
            </view>
            <text class="order-price">¥{{ order.totalPrice }}</text>
          </view>
        </view>
      </view>
      <EmptyState v-if="!filteredOrders.length" text="暂无订单" />
      <view class="list-bottom" v-if="filteredOrders.length">
        <text class="bottom-text">{{ isLoading ? '加载中...' : hasMore ? '上拉加载更多' : '没有更多了' }}</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import TagLabel from '@/components/common/TagLabel.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { getOrderList, cancelOrder } from '@/api/modules/order'
import { resolveUrl } from '@/utils/request'
export default {
  components: { TagLabel, EmptyState },
  data() {
    return {
      statusBarHeight: 20,
      currentTab: 0,
      tabs: ['全部', '待支付', '待使用', '已完成', '退款'],
      orderList: [],
      isLoading: false,
      page: 1,
      pageSize: 10,
      total: 0,
      loading: false
    }
  },
  computed: {
    hasMore() {
      return this.page * this.pageSize < this.total
    },
    filteredOrders() {
      if (this.currentTab === 0) return this.orderList
      const statusMap = { 1: 0, 2: 1, 3: 2, 4: 4 }
      return this.orderList.filter(o => o.status === statusMap[this.currentTab])
    }
  },
  watch: {
    currentTab() {
      this.page = 1
      this.loadOrders()
    }
  },
  onLoad(options) {
    this.statusBarHeight = uni.getWindowInfo()?.statusBarHeight || 20
    if (options.status !== undefined) {
      const map = { 0: 1, 1: 2, 2: 3, 4: 4 }
      this.currentTab = map[Number(options.status)] || 0
    }
    this.loadOrders()
  },
  methods: {
    goBack() { uni.navigateBack() },
    async loadOrders() {
      this.loading = true
      try {
        const statusMap = { 0: undefined, 1: 0, 2: 1, 3: 2, 4: 4 }
        const params = { page: this.page, pageSize: this.pageSize }
        if (this.currentTab !== 0) {
          params.status = statusMap[this.currentTab]
        }
        const data = await getOrderList(params)
        const list = ((data && data.list) || data || []).map(o => {
          const statusKeyMap = { 0: 'pending', 1: 'paid', 2: 'used', 3: 'cancelled', 4: 'refunded' }
          const schedule = o.schedule || {}
          const movie = o.movie || schedule.movie || {}
          const cinema = o.cinema || schedule.cinema || {}
          const hall = schedule.hall || {}
          const items = o.items || o.order_items || []
          const seatsStr = items.map(i => `${i.row_num}排${i.col_num}座`).join('、')
          return {
            id: o.id,
            movieTitle: movie.title || '',
            poster: resolveUrl(movie.poster_url) || '',
            cinemaName: cinema.name || '',
            showTime: schedule.show_time || '',
            hallName: hall.name || '',
            seats: seatsStr,
            totalPrice: o.pay_amount || o.total_amount || 0,
            status: o.status,
            statusKey: statusKeyMap[o.status] || 'pending'
          }
        })
        if (this.page === 1) {
          this.orderList = list
        } else {
          this.orderList = [...this.orderList, ...list]
        }
        this.total = (data && data.total) || 0
      } catch (e) {
        uni.showToast({ title: '获取订单列表失败', icon: 'none' })
      } finally {
        this.loading = false
        this.isLoading = false
      }
    },
    async onCancelOrder(order) {
      try {
        await cancelOrder(order.id)
        uni.showToast({ title: '取消成功', icon: 'success' })
        this.loadOrders()
      } catch (e) {
        uni.showToast({ title: '取消订单失败', icon: 'none' })
      }
    },
    statusText(status) {
      const map = { 0: '待支付', 1: '待使用', 2: '已完成', 3: '已取消', 4: '已退款' }
      return map[status] || ''
    },
    loadMore() {
      if (this.isLoading || !this.hasMore) return
      this.isLoading = true
      this.page++
      this.loadOrders()
    },
    goDetail(order) {
      uni.navigateTo({ url: `/pages/order/detail?id=${order.id}` })
    }
  }
}
</script>

<style lang="scss" scoped>
.page-order-list {
  min-height: 100vh;
  background: $page-bg;
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.order-header {
  background: $card-bg;
  flex-shrink: 0;
}
.header-bar {
  display: flex;
  align-items: center;
  height: 88rpx;
  padding: 0 $page-padding;
}
.header-left, .header-right {
  width: 80rpx;
  display: flex;
  align-items: center;
}
.header-back {
  width: 48rpx;
  height: 48rpx;
}
.header-title {
  flex: 1;
  font-size: 32rpx;
  font-weight: bold;
  color: $text-primary;
  text-align: center;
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
.order-scroll { width: 100%; flex: 1; }
.order-list { padding: 20rpx $page-padding; }
.order-item { background: $card-bg; border-radius: $radius-card; padding: 24rpx; margin-bottom: 20rpx; box-shadow: $shadow-card; }
.order-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16rpx; }
.order-cinema { font-size: 26rpx; color: $text-secondary; }
.order-main { display: flex; align-items: center; }
.order-poster { width: 100rpx; height: 140rpx; border-radius: $radius-tag; flex-shrink: 0; margin-right: 20rpx; }
.order-info { flex: 1; }
.order-movie { font-size: 28rpx; font-weight: bold; color: $text-primary; }
.order-session { font-size: 24rpx; color: $text-secondary; margin-top: 8rpx; }
.order-seats { font-size: 24rpx; color: $text-tertiary; margin-top: 4rpx; }
.order-price { font-size: 32rpx; font-weight: bold; color: $brand-pink; margin-left: 16rpx; flex-shrink: 0; }
.list-bottom { padding: 30rpx 0; text-align: center; }
.bottom-text { font-size: 24rpx; color: $text-tertiary; }
</style>
