<template>
  <view class="page-select-seat">
    <view class="seat-nav" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="nav-bar">
        <view class="nav-left" @tap="goBack">
          <image class="nav-back" src="/static/icons/btn_返回.png" mode="aspectFit" />
        </view>
        <view class="nav-center">
          <text class="nav-title text-ellipsis">{{ movieTitle }}</text>
          <text class="nav-sub">{{ hallName || '' }}</text>
        </view>
        <view class="nav-right"></view>
      </view>
    </view>

    <view class="screen-indicator">
      <view class="screen-bar"></view>
      <text class="screen-text">银幕</text>
    </view>

    <scroll-view scroll-y scroll-x class="seat-scroll">
      <view class="seat-area">
        <view class="seat-row" v-for="(row, rIdx) in seatMatrix" :key="rIdx">
          <text class="row-label">{{ row.rowNum }}</text>
          <view class="seat-track">
            <view class="seat-cell" v-for="(seat, sIdx) in row.seats" :key="sIdx" @tap="onSeatTap(seat)">
              <view class="seat" :class="[getSeatClass(seat)]" :style="seat.type === 3 ? 'width:96rpx;' : ''">
                <text class="seat-icon">{{ getSeatIcon(seat) }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="seat-legend">
      <view class="legend-item"><view class="legend-seat legend-available"><text class="legend-icon">🪑</text></view><text class="legend-text">可选</text></view>
      <view class="legend-item"><view class="legend-seat legend-sold"><text class="legend-icon">🚫</text></view><text class="legend-text">已售</text></view>
      <view class="legend-item"><view class="legend-seat legend-selected"><text class="legend-icon">🪑</text></view><text class="legend-text">已选</text></view>
      <view class="legend-item"><view class="legend-seat legend-couple"><text class="legend-icon">💑</text></view><text class="legend-text">情侣座</text></view>
    </view>

    <view class="bottom-bar">
      <view class="selected-info">
        <text class="selected-text" v-if="selectedSeats.length">已选 {{ selectedSeats.length }}座</text>
        <text class="selected-text" v-else>请选择座位</text>
        <text class="selected-detail" v-if="selectedSeats.length">{{ selectedSeats.map(s => `${s.rowNum}排${s.colNum}座`).join('、') }}</text>
      </view>
      <view class="price-info" v-if="selectedSeats.length">
        <text class="total-price">¥{{ totalPrice }}</text>
      </view>
      <GradientButton text="确认选座" type="buy" height="80rpx" fontSize="28rpx" width="240rpx" :disabled="!selectedSeats.length" @tap="goConfirm" />
    </view>
  </view>
</template>

<script>
import GradientButton from '@/components/common/GradientButton.vue'
import { getScheduleSeats } from '@/api/modules/schedule'

export default {
  components: { GradientButton },
  data() {
    return {
      movieId: 0, cinemaId: 0, cinemaName: '', sessionId: 0, hallName: '', showTime: '',
      movieTitle: '', price: 35,
      statusBarHeight: 20,
      selectedSeats: [],
      seatMatrix: [],
      loading: false
    }
  },
  computed: {
    totalPrice() {
      return (this.selectedSeats.length * this.price).toFixed(0)
    }
  },
  onLoad(options) {
    this.statusBarHeight = uni.getWindowInfo()?.statusBarHeight || 20
    this.movieId = Number(options.movieId) || 0
    this.cinemaId = Number(options.cinemaId) || 0
    this.cinemaName = decodeURIComponent(options.cinemaName || '')
    this.sessionId = Number(options.sessionId) || 0
    this.hallName = decodeURIComponent(options.hallName || '')
    this.showTime = decodeURIComponent(options.showTime || '')
    this.price = Number(options.price) || 35
    this.movieTitle = decodeURIComponent(options.movieTitle || '') || '选座'
    this.loadSeats()
  },
  methods: {
    goBack() {
      uni.navigateBack({ delta: 1 })
    },
    async loadSeats() {
      this.loading = true
      try {
        const data = await getScheduleSeats(this.sessionId)
        this.buildSeatMatrix(data)
      } catch (e) {
        uni.showToast({ title: '获取座位信息失败', icon: 'none' })
        this.initFallbackSeats()
      } finally {
        this.loading = false
      }
    },
    buildSeatMatrix(data) {
      if (!data || !data.hallSeats || !data.hallSeats.length) {
        this.initFallbackSeats()
        return
      }
      const seats = data.seats || []
      const seatMap = {}
      seats.forEach(s => {
        const key = `${s.row_num}-${s.col_num}`
        seatMap[key] = s
      })
      const hallSeats = data.hallSeats
      const rowMap = {}
      hallSeats.forEach(hs => {
        const rowNum = String(hs.row_num)
        if (!rowMap[rowNum]) {
          rowMap[rowNum] = { rowNum: hs.row_num, seats: [] }
        }
        const key = `${hs.row_num}-${hs.col_num}`
        const scheduleSeat = seatMap[key]
        rowMap[rowNum].seats.push({
          id: hs.id,
          seatId: hs.id,
          rowNum: hs.row_num,
          colNum: hs.col_num,
          type: hs.seat_type !== undefined ? hs.seat_type : 1,
          status: scheduleSeat ? scheduleSeat.status : 0,
          selected: false
        })
      })
      const sortedKeys = Object.keys(rowMap).sort((a, b) => Number(a) - Number(b))
      this.seatMatrix = sortedKeys.map(k => {
        const row = rowMap[k]
        row.seats.sort((a, b) => a.colNum - b.colNum)
        return row
      })
    },
    initFallbackSeats() {
      const rows = 8, cols = 12
      const soldSeats = new Set(['2-3', '2-4', '3-7', '3-8', '5-5', '5-6', '6-10', '6-11', '7-2', '7-3', '7-4'])
      for (let r = 0; r < rows; r++) {
        const row = { rowNum: r + 1, seats: [] }
        for (let c = 0; c < cols; c++) {
          const key = `${r + 1}-${c + 1}`
          let type = 1
          if (r >= 6 && c % 2 === 0 && c < cols - 1) type = 3
          if (r === 0 && (c === 0 || c === cols - 1)) type = 2
          row.seats.push({
            id: (r * cols + c + 1),
            seatId: (r * cols + c + 1),
            rowNum: r + 1, colNum: c + 1, type,
            status: soldSeats.has(key) ? 1 : 0,
            selected: false
          })
        }
        this.seatMatrix.push(row)
      }
    },
    getSeatClass(seat) {
      if (seat.status === 1 || seat.status === 2) return 'seat-sold'
      if (seat.type === 2) return 'seat-unavailable'
      if (seat.selected) return 'seat-selected'
      if (seat.type === 3) return 'seat-couple'
      return 'seat-available'
    },
    getSeatIcon(seat) {
      if (seat.status === 1 || seat.status === 2) return ''
      if (seat.type === 2) return ''
      if (seat.type === 3) return '💑'
      return ''
    },
    onSeatTap(seat) {
      if (seat.status === 1 || seat.status === 2 || seat.type === 2) return
      if (seat.selected) {
        seat.selected = false
        this.selectedSeats = this.selectedSeats.filter(s => !(s.rowNum === seat.rowNum && s.colNum === seat.colNum))
      } else {
        if (this.selectedSeats.length >= 4) {
          uni.showToast({ title: '最多选择4个座位', icon: 'none' })
          return
        }
        seat.selected = true
        this.selectedSeats.push({ ...seat })
      }
    },
    goConfirm() {
      if (!this.selectedSeats.length) return
      const seatIds = this.selectedSeats.map(s => s.id)
      const seatsStr = JSON.stringify(this.selectedSeats.map(s => ({ row: s.rowNum, col: s.colNum, id: s.id })))
      uni.navigateTo({
        url: `/pages/order/confirm?movieId=${this.movieId}&cinemaId=${this.cinemaId}&cinemaName=${encodeURIComponent(this.cinemaName)}&sessionId=${this.sessionId}&hallName=${encodeURIComponent(this.hallName)}&showTime=${encodeURIComponent(this.showTime)}&price=${this.price}&seats=${encodeURIComponent(seatsStr)}&seatIds=${encodeURIComponent(JSON.stringify(seatIds))}`
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.page-select-seat {
  min-height: 100vh;
  background: $page-bg;
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.seat-nav {
  background: $card-bg;
  flex-shrink: 0;
}
.nav-bar {
  display: flex;
  align-items: center;
  height: 88rpx;
  padding: 0 $page-padding;
}
.nav-left, .nav-right {
  width: 80rpx;
  display: flex;
  align-items: center;
}
.nav-back {
  width: 48rpx;
  height: 48rpx;
}
.nav-center {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.nav-title {
  font-size: 30rpx;
  font-weight: bold;
  color: $text-primary;
  max-width: 400rpx;
}
.nav-sub {
  font-size: 20rpx;
  color: $text-secondary;
  margin-top: 2rpx;
}
.screen-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24rpx 0 16rpx;
  background: $card-bg;
  border-bottom: 1rpx solid $card-border;
  flex-shrink: 0;
}
.screen-bar {
  width: 60%;
  height: 8rpx;
  background: linear-gradient(90deg, transparent, $brand-pink, transparent);
  border-radius: 4rpx;
}
.screen-text {
  font-size: 22rpx;
  color: $text-tertiary;
  margin-top: 8rpx;
}
.seat-scroll {
  width: 100%;
  flex: 1;
  overflow-x: auto;
  overflow-y: hidden;
}
.seat-area {
  padding: 24rpx 8rpx;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: max-content;
}
.seat-row {
  display: flex;
  align-items: center;
  margin-bottom: 10rpx;
}
.row-label {
  width: 44rpx;
  font-size: 22rpx;
  color: $text-tertiary;
  text-align: center;
  flex-shrink: 0;
}
.seat-track {
  display: flex;
  align-items: center;
}
.seat-cell {
  margin: 5rpx 4rpx;
  flex-shrink: 0;
}
.seat {
  width: 46rpx;
  height: 40rpx;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
}
.seat-icon {
  font-size: 22rpx;
  line-height: 1;
}
.seat-available {
  background: #E8F5E9;
  border: 1rpx solid #A5D6A7;
}
.seat-available:active {
  transform: scale(0.88);
  opacity: 0.6;
}
.seat-sold {
  background: #F5F5F5;
  border: 1rpx solid #E0E0E0;
}
.seat-unavailable {
  background: transparent;
}
.seat-selected {
  background: $brand-pink;
  border: 1rpx solid $brand-pink;
}
.seat-couple {
  background: #FFF3E0;
  border: 1rpx solid #FFCC80;
  width: 96rpx;
}
.seat-legend {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 18rpx;
  background: $card-bg;
  flex-shrink: 0;
}
.legend-item {
  display: flex;
  align-items: center;
  margin: 0 20rpx;
}
.legend-seat {
  width: 32rpx;
  height: 26rpx;
  border-radius: 4rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 8rpx;
}
.legend-icon {
  font-size: 16rpx;
  line-height: 1;
}
.legend-available { background: #E8F5E9; border: 1rpx solid #A5D6A7; }
.legend-sold { background: #F5F5F5; border: 1rpx solid #E0E0E0; }
.legend-selected { background: $brand-pink; }
.legend-couple { background: #FFF3E0; border: 1rpx solid #FFCC80; width: 48rpx; }
.legend-text {
  font-size: 22rpx;
  color: $text-tertiary;
}
.bottom-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx $page-padding;
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
  background: $card-bg;
  box-shadow: 0 -4rpx 12rpx rgba(0, 0, 0, 0.05);
  flex-shrink: 0;
}
.selected-info {
  flex: 1;
}
.selected-text {
  font-size: 28rpx;
  font-weight: bold;
  color: $text-primary;
}
.selected-detail {
  font-size: 22rpx;
  color: $text-secondary;
  margin-top: 4rpx;
  display: block;
}
.price-info {
  margin: 0 20rpx;
}
.total-price {
  font-size: 36rpx;
  font-weight: bold;
  color: $brand-pink;
}
</style>
