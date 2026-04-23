<template>
  <view class="search-box" :class="{ 'search-box-active': focused }" @tap="handleTap">
    <image class="search-icon" src="/static/icons/btn_搜索.png" mode="aspectFit" />
    <text class="search-placeholder" v-if="!value && !focused">{{ placeholder }}</text>
    <input v-else class="search-input" :value="value" :focus="focus" :placeholder="placeholder" placeholder-style="color: #CCCCCC; font-size: 26rpx;" confirm-type="search" @input="onInput" @focus="onFocus" @blur="onBlur" @confirm="onConfirm" />
  </view>
</template>
<script>
export default {
  name: 'SearchBox',
  props: {
    value: { type: String, default: '' },
    placeholder: { type: String, default: '搜索影片、影院' },
    focus: { type: Boolean, default: false }
  },
  data() {
    return {
      focused: false
    }
  },
  methods: {
    handleTap() {
      this.$emit('tap')
    },
    onInput(e) {
      this.$emit('input', e.detail.value)
    },
    onFocus() {
      this.focused = true
      this.$emit('focus')
    },
    onBlur() {
      this.focused = false
      this.$emit('blur')
    },
    onConfirm() {
      this.$emit('confirm', this.value)
    }
  }
}
</script>
<style lang="scss" scoped>
.search-box {
  display: flex;
  align-items: center;
  flex: 1;
  height: 64rpx;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 32rpx;
  padding: 0 24rpx;
  transition: background 0.3s;
}
.search-box-active {
  background: rgba(255, 255, 255, 0.9);
}
.search-icon {
  width: 32rpx;
  height: 32rpx;
  margin-right: 12rpx;
  opacity: 0.6;
}
.search-placeholder {
  font-size: 26rpx;
  color: #CCCCCC;
}
.search-input {
  flex: 1;
  font-size: 26rpx;
  color: $text-primary;
  height: 64rpx;
}
</style>
