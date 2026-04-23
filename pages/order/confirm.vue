<template>
  <view class="page-order-confirm">
    <scroll-view scroll-y class="confirm-scroll">
      <view class="movie-card">
        <text class="movie-title">飞驰人生3</text>
        <view class="session-info">
          <text class="info-text">CGV影城 · 1号IMAX厅</text>
          <text class="info-text">今天 10:30</text>
          <text class="info-text">{{ seatDisplay }}</text>
        </view>
      </view>

      <view class="price-section">
        <view class="price-item">
          <text class="price-label">票价</text>
          <text class="price-value">¥{{ price }} × {{ seatCount }}</text>
        </view>
        <view class="price-item">
          <text class="price-label">优惠券</text>
          <text class="price-value coupon-select" @tap="showCouponPicker = true">{{ selectedCoupon ? `-¥${selectedCoupon.value}` : '选择优惠券 ›' }}</text>
        </view>
        <view class="price-total">
          <text class="total-label">合计</text>
          <text class="total-value">¥{{ totalAmount }}</text>
        </view>
      </view>

      <view class="phone-section">
        <text class="phone-label">手机号</text>
        <input class="phone-input" type="number" v-model="phone" placeholder="接收取票码" maxlength="11" />
      </view>
    </scroll-view>

    <view class="bottom-bar">
      <view class="pay-info">
        <text class="pay-label">需支付</text>
        <text class="pay-amount">¥{{ totalAmount }}</text>
      </view>
      <GradientButton text="提交订单" type="buy" height="80rpx" fontSize="30rpx" width="280rpx" @tap="submitOrder" />
    </view>
  </view>
</template>

<script>
import GradientButton from '@/components/common/GradientButton.vue'
import { createOrder, getAvailableCoupons } from '@/api/modules/order'
export default {
  components: { GradientButton },
  data() {
    return {
      price: 35, seatCount: 0, seatDisplay: '',
      phone: '', showCouponPicker: false, selectedCoupon: null,
      coupons: [],
      movieId: 0, cinemaId: 0, cinemaName: '', sessionId: 0, hallName: '', showTime: '',
      seatIds: [],
      submitting: false,
      loading: false
    }
  },
  computed: {
    totalAmount() {
      let total = this.price * this.seatCount
      if (this.selectedCoupon) total -= this.selectedCoupon.value
      return Math.max(0, total).toFixed(0)
    }
  },
  onLoad(options) {
    this.price = Number(options.price) || 35
    this.movieId = options.movieId || 0
    this.cinemaId = options.cinemaId || 0
    this.cinemaName = options.cinemaName ? decodeURIComponent(options.cinemaName) : ''
    this.sessionId = options.sessionId || 0
    this.hallName = options.hallName ? decodeURIComponent(options.hallName) : ''
    this.showTime = options.showTime ? decodeURIComponent(options.showTime) : ''
    if (options.seats) {
      try {
        const seats = JSON.parse(decodeURIComponent(options.seats))
        this.seatCount = seats.length
        this.seatDisplay = seats.map(s => `${s.row}排${s.col}座`).join('、')
        this.seatIds = seats.map(s => s.id)
      } catch (e) {}
    }
    if (options.seatIds) {
      try {
        this.seatIds = JSON.parse(decodeURIComponent(options.seatIds))
      } catch (e) {}
    }
    this.loadCoupons()
  },
  methods: {
    async loadCoupons() {
      this.loading = true
      try {
        const data = await getAvailableCoupons({ amount: this.price * this.seatCount })
        this.coupons = data || []
      } catch (e) {
        this.coupons = []
      } finally {
        this.loading = false
      }
    },
    async submitOrder() {
      if (!this.phone) {
        uni.showToast({ title: '请输入手机号', icon: 'none' })
        return
      }
      if (!this.sessionId) {
        uni.showToast({ title: '场次信息无效', icon: 'none' })
        return
      }
      if (!this.seatIds || this.seatIds.length === 0) {
        uni.showToast({ title: '请选择座位', icon: 'none' })
        return
      }
      if (this.submitting) return
      this.submitting = true
      try {
        const data = await createOrder({
          scheduleId: this.sessionId,
          seatIds: this.seatIds,
          couponId: this.selectedCoupon ? this.selectedCoupon.id : null,
          phone: this.phone
        })
        uni.redirectTo({ url: `/pages/order/payment?orderId=${data.id || data.order_id}&amount=${this.totalAmount}` })
      } catch (e) {
        uni.showToast({ title: e?.message || '创建订单失败', icon: 'none' })
      } finally {
        this.submitting = false
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.page-order-confirm { min-height: 100vh; background: $page-bg; display: flex; flex-direction: column; height: 100vh; }
.confirm-scroll { width: 100%; flex: 1; }
.movie-card { background: $card-bg; padding: 24rpx $page-padding; margin-bottom: 20rpx; }
.movie-title { font-size: 32rpx; font-weight: bold; color: $text-primary; }
.session-info { margin-top: 16rpx; }
.info-text { font-size: 26rpx; color: $text-secondary; display: block; margin-top: 8rpx; }
.price-section { background: $card-bg; padding: 24rpx $page-padding; margin-bottom: 20rpx; }
.price-item { display: flex; justify-content: space-between; padding: 12rpx 0; }
.price-label { font-size: 26rpx; color: $text-secondary; }
.price-value { font-size: 26rpx; color: $text-primary; }
.coupon-select { color: $brand-pink; }
.price-total { display: flex; justify-content: space-between; padding-top: 16rpx; border-top: 1rpx solid $card-border; margin-top: 8rpx; }
.total-label { font-size: 28rpx; font-weight: bold; color: $text-primary; }
.total-value { font-size: 32rpx; font-weight: bold; color: $brand-pink; }
.phone-section { background: $card-bg; padding: 24rpx $page-padding; display: flex; align-items: center; }
.phone-label { font-size: 26rpx; color: $text-secondary; margin-right: 20rpx; flex-shrink: 0; }
.phone-input { flex: 1; font-size: 28rpx; color: $text-primary; }
.bottom-bar { display: flex; align-items: center; justify-content: space-between; padding: 20rpx $page-padding; padding-bottom: calc(20rpx + env(safe-area-inset-bottom)); background: $card-bg; box-shadow: 0 -4rpx 12rpx rgba(0,0,0,0.05); }
.pay-info { display: flex; align-items: baseline; }
.pay-label { font-size: 26rpx; color: $text-secondary; margin-right: 8rpx; }
.pay-amount { font-size: 40rpx; font-weight: bold; color: $brand-pink; }
</style>
