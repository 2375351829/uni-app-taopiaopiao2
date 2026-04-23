<template>
  <view class="page-payment">
    <view class="payment-card">
      <text class="amount-label">支付金额</text>
      <text class="amount-value">¥{{ amount }}</text>
      <view class="countdown" v-if="countdown > 0">
        <text class="countdown-text">请在{{ Math.floor(countdown / 60) }}分{{ countdown % 60 }}秒内完成支付</text>
      </view>
    </view>
    <view class="pay-methods">
      <view class="method-item active">
        <text class="method-icon">💳</text>
        <text class="method-name">模拟支付</text>
        <text class="method-check">✓</text>
      </view>
    </view>
    <view class="pay-btn-wrap">
      <GradientButton :text="'确认支付 ¥' + amount" type="buy" height="88rpx" fontSize="32rpx" @tap="simulatePay" />
    </view>
  </view>
</template>

<script>
import GradientButton from '@/components/common/GradientButton.vue'
import { payOrder } from '@/api/modules/order'
export default {
  components: { GradientButton },
  data() {
    return { amount: '0', orderId: 0, countdown: 900, timer: null, paying: false }
  },
  onLoad(options) {
    this.amount = options.amount || '0'
    this.orderId = options.orderId || 0
    this.timer = setInterval(() => {
      this.countdown--
      if (this.countdown <= 0) {
        clearInterval(this.timer)
        uni.showToast({ title: '支付超时', icon: 'none' })
      }
    }, 1000)
  },
  onUnload() { if (this.timer) clearInterval(this.timer) },
  methods: {
    async simulatePay() {
      if (this.paying) return
      this.paying = true
      uni.showLoading({ title: '支付中...' })
      try {
        await payOrder(this.orderId)
        uni.hideLoading()
        uni.redirectTo({ url: `/pages/order/detail?id=${this.orderId}` })
      } catch (e) {
        uni.hideLoading()
        uni.showToast({ title: '支付失败', icon: 'none' })
      } finally {
        this.paying = false
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.page-payment { min-height: 100vh; background: $page-bg; padding-top: 40rpx; }
.payment-card { background: $card-bg; border-radius: $radius-card; padding: 60rpx $page-padding; margin: 0 $page-padding; text-align: center; }
.amount-label { font-size: 28rpx; color: $text-secondary; }
.amount-value { font-size: 72rpx; font-weight: bold; color: $brand-pink; display: block; margin-top: 20rpx; }
.countdown { margin-top: 24rpx; }
.countdown-text { font-size: 24rpx; color: $color-warning; }
.pay-methods { background: $card-bg; margin: 20rpx $page-padding; border-radius: $radius-card; overflow: hidden; }
.method-item { display: flex; align-items: center; padding: 28rpx 24rpx; border-bottom: 1rpx solid $card-border; }
.method-item:last-child { border-bottom: none; }
.method-item.active { background: rgba($brand-pink, 0.05); }
.method-icon { font-size: 40rpx; margin-right: 20rpx; }
.method-name { flex: 1; font-size: 28rpx; color: $text-primary; }
.method-check { font-size: 32rpx; color: $brand-pink; }
.pay-btn-wrap { padding: 40rpx $page-padding; padding-bottom: calc(40rpx + env(safe-area-inset-bottom)); }
</style>
