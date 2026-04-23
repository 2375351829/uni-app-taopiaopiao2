<template>
  <view class="home-navbar" :class="{ 'navbar-sticky': isSticky }" :style="{ paddingTop: statusBarHeight + 'px' }">
    <view class="navbar-content" :style="{ height: navHeight + 'px' }">
      <view class="navbar-left" @tap="showCityPicker">
        <text class="city-text">{{ city }}</text>
        <text class="city-arrow">▼</text>
      </view>
      <view class="navbar-center" @tap="goSearch">
        <SearchBox placeholder="搜索影片、影院" :value="''" />
      </view>
      <view class="navbar-right">
        <image class="nav-icon" src="/static/icons/btn_定位.png" mode="aspectFit" @tap="relocate" />
      </view>
    </view>
  </view>
</template>
<script>
import SearchBox from '@/components/common/SearchBox.vue'
export default {
  name: 'HomeNavbar',
  components: { SearchBox },
  props: {
    city: { type: String, default: '重庆市' },
    isSticky: { type: Boolean, default: false }
  },
  data() {
    return {
      statusBarHeight: 20,
      navHeight: 44
    }
  },
  created() {
    try {
      const windowInfo = uni.getWindowInfo()
      this.statusBarHeight = windowInfo.statusBarHeight || 20
    } catch (e) {
      this.statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 20
    }
  },
  methods: {
    showCityPicker() {
      this.$emit('cityTap')
    },
    goSearch() {
      uni.navigateTo({ url: '/pages/search/index' })
    },
    relocate() {
      this.$emit('relocate')
    }
  }
}
</script>
<style lang="scss" scoped>
.home-navbar {
  position: relative;
  z-index: 100;
  background: $gradient-header;
  transition: background 0.3s, box-shadow 0.3s;
}
.navbar-sticky {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: #FFFFFF;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.08);
}
.navbar-content {
  display: flex;
  align-items: center;
  padding: 0 24rpx;
}
.navbar-left {
  display: flex;
  align-items: center;
  margin-right: 16rpx;
  flex-shrink: 0;
}
.city-text {
  font-size: 30rpx;
  font-weight: bold;
  color: #FFFFFF;
}
.navbar-sticky .city-text {
  color: $text-primary;
}
.city-arrow {
  font-size: 18rpx;
  color: #FFFFFF;
  margin-left: 4rpx;
}
.navbar-sticky .city-arrow {
  color: $text-tertiary;
}
.navbar-center {
  flex: 1;
}
.navbar-right {
  margin-left: 16rpx;
  flex-shrink: 0;
}
.nav-icon {
  width: 44rpx;
  height: 44rpx;
}
</style>
