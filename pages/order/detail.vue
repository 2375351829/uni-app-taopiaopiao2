<template>
  <view class="page-order-detail">
    <view class="status-card" :class="'status-' + order.statusKey">
      <text class="status-text">{{ statusText }}</text>
    </view>
    <view class="detail-card">
      <view class="movie-section">
        <image class="movie-poster" :src="order.poster" mode="aspectFill" />
        <view class="movie-info">
          <text class="movie-title">{{ order.movieTitle }}</text>
          <text class="movie-meta">{{ order.cinemaName }}</text>
          <text class="movie-meta">{{ order.showTime }} | {{ order.hallName }}</text>
          <text class="movie-meta">{{ order.seats }}</text>
        </view>
      </view>
    </view>
    <view class="detail-card" v-if="order.pickCode">
      <text class="card-label">取票码</text>
      <text class="pick-code">{{ order.pickCode }}</text>
    </view>
    <view class="detail-card">
      <text class="card-label">金额明细</text>
      <view class="price-row"><text class="price-label">票价</text><text class="price-val">¥{{ order.unitPrice }} × {{ order.ticketCount }}</text></view>
      <view class="price-row total"><text class="price-label">合计</text><text class="price-val">¥{{ order.totalPrice }}</text></view>
    </view>
  </view>
</template>

<script>
import { getOrderDetail, cancelOrder } from '@/api/modules/order'
import { resolveUrl } from '@/utils/request'
export default {
  data() {
    return {
      orderId: 0,
      loading: false,
      order: {
        id: 0, movieTitle: '', poster: '',
        cinemaName: '', showTime: '', hallName: '',
        seats: '', unitPrice: 0, ticketCount: 0, totalPrice: 0,
        status: 0, statusKey: 'pending', pickCode: ''
      }
    }
  },
  computed: {
    statusText() {
      const map = { 0: '待支付', 1: '待使用', 2: '已完成', 3: '已取消', 4: '已退款' }
      return map[this.order.status] || ''
    }
  },
  onLoad(options) {
    if (options.id) {
      this.orderId = options.id
      this.loadOrderDetail()
    }
  },
  methods: {
    async loadOrderDetail() {
      this.loading = true
      try {
        const data = await getOrderDetail(this.orderId)
        const statusKeyMap = { 0: 'pending', 1: 'paid', 2: 'used', 3: 'cancelled', 4: 'refunded' }
        const schedule = data.schedule || {}
        const movie = data.movie || schedule.movie || {}
        const cinema = data.cinema || schedule.cinema || {}
        const hall = schedule.hall || {}
        const items = data.items || data.order_items || []
        const seatsStr = items.map(i => `${i.row_num}排${i.col_num}座`).join('、')
        this.order = {
          id: data.id,
          movieTitle: movie.title || '',
          poster: resolveUrl(movie.poster_url) || '',
          cinemaName: cinema.name || '',
          showTime: schedule.show_time || '',
          hallName: hall.name || '',
          seats: seatsStr,
          unitPrice: items.length ? items[0].price : (schedule.price || 0),
          ticketCount: items.length,
          totalPrice: data.pay_amount || data.total_amount || 0,
          status: data.status,
          statusKey: statusKeyMap[data.status] || 'pending',
          pickCode: data.pick_code || ''
        }
      } catch (e) {
        uni.showToast({ title: '获取订单详情失败', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    async onCancelOrder() {
      try {
        await cancelOrder(this.orderId)
        uni.showToast({ title: '取消成功', icon: 'success' })
        this.loadOrderDetail()
      } catch (e) {
        uni.showToast({ title: '取消订单失败', icon: 'none' })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.page-order-detail { min-height: 100vh; background: $page-bg; }
.status-card { padding: 40rpx $page-padding; text-align: center; }
.status-paid { background: $gradient-buy-btn; }
.status-pending { background: $color-warning; }
.status-text { font-size: 36rpx; font-weight: bold; color: #FFFFFF; }
.detail-card { background: $card-bg; margin: 20rpx $page-padding; border-radius: $radius-card; padding: 24rpx; }
.movie-section { display: flex; }
.movie-poster { width: 140rpx; height: 196rpx; border-radius: $radius-tag; flex-shrink: 0; margin-right: 20rpx; }
.movie-info { flex: 1; }
.movie-title { font-size: 32rpx; font-weight: bold; color: $text-primary; }
.movie-meta { font-size: 26rpx; color: $text-secondary; margin-top: 8rpx; display: block; }
.card-label { font-size: 28rpx; font-weight: bold; color: $text-primary; margin-bottom: 16rpx; }
.pick-code { font-size: 56rpx; font-weight: bold; color: $brand-pink; text-align: center; letter-spacing: 8rpx; }
.price-row { display: flex; justify-content: space-between; padding: 12rpx 0; }
.price-label { font-size: 26rpx; color: $text-secondary; }
.price-val { font-size: 26rpx; color: $text-primary; }
.price-row.total { border-top: 1rpx solid $card-border; margin-top: 8rpx; padding-top: 16rpx; }
.price-row.total .price-val { font-weight: bold; color: $brand-pink; font-size: 30rpx; }
</style>
