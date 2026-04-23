<template>
  <view class="page-login">
    <view class="login-header" :style="{ paddingTop: statusBarHeight + 'px' }">
      <image class="back-btn" src="/static/icons/btn_返回.png" mode="aspectFit" @tap="goBack" />
    </view>
    <view class="login-content">
      <text class="app-title">淘票票</text>
      <text class="app-subtitle">看电影，更方便</text>
      <view class="form-section">
        <view class="login-tabs">
          <view class="login-tab" :class="{ active: loginType === 'password' }" @tap="loginType = 'password'; code = ''"><text class="tab-text">密码登录</text></view>
          <view class="login-tab" :class="{ active: loginType === 'sms' }" @tap="loginType = 'sms'; password = ''"><text class="tab-text">验证码登录</text></view>
        </view>
        <view class="input-group">
          <text class="input-label">手机号</text>
          <input class="input-field" type="number" v-model="phone" placeholder="请输入手机号" maxlength="11" />
        </view>
        <view class="input-group" v-if="loginType === 'password'">
          <text class="input-label">密码</text>
          <input class="input-field" type="text" v-model="password" placeholder="请输入密码" password />
        </view>
        <view class="input-group" v-if="loginType === 'sms'">
          <text class="input-label">验证码</text>
          <view class="code-row">
            <input class="input-field code-input" type="number" v-model="code" placeholder="请输入验证码" maxlength="6" />
            <view class="code-btn" @tap="sendCode"><text class="code-btn-text">{{ codeText }}</text></view>
          </view>
        </view>
        <GradientButton text="登录" type="buy" height="88rpx" fontSize="32rpx" @tap="doLogin" />
      </view>
      <view class="login-footer">
        <text class="footer-link" @tap="goRegister">注册账号</text>
        <text class="footer-link">忘记密码？</text>
      </view>
    </view>
  </view>
</template>

<script>
import GradientButton from '@/components/common/GradientButton.vue'
import { setToken, setUserInfo } from '@/utils/auth'
import { login as loginApi, smsLogin as smsLoginApi, sendCode as sendCodeApi } from '@/api/modules/auth'
export default {
  components: { GradientButton },
  data() {
    return { statusBarHeight: 20, phone: '', password: '', loginType: 'password', code: '', codeText: '获取验证码', countdown: 0, timer: null, loading: false }
  },
  onLoad() { this.statusBarHeight = uni.getWindowInfo()?.statusBarHeight || 20 },
  onUnload() { if (this.timer) clearInterval(this.timer) },
  methods: {
    goBack() { uni.navigateBack() },
    goRegister() { uni.navigateTo({ url: '/pages/auth/register' }) },
    switchLoginType() {
      this.loginType = this.loginType === 'password' ? 'sms' : 'password'
      this.code = ''
      this.password = ''
    },
    sendCode() {
      if (this.countdown > 0 || !this.phone) return
      this.countdown = 60
      this.timer = setInterval(() => {
        this.countdown--
        this.codeText = `${this.countdown}s`
        if (this.countdown <= 0) { clearInterval(this.timer); this.codeText = '获取验证码' }
      }, 1000)
      sendCodeApi({ phone: this.phone }).catch(() => {})
      uni.showToast({ title: '验证码已发送', icon: 'none' })
    },
    async doLogin() {
      if (!this.phone) {
        uni.showToast({ title: '请输入手机号', icon: 'none' }); return
      }
      if (this.loginType === 'password' && !this.password) {
        uni.showToast({ title: '请输入密码', icon: 'none' }); return
      }
      if (this.loginType === 'sms' && !this.code) {
        uni.showToast({ title: '请输入验证码', icon: 'none' }); return
      }
      if (this.loading) return
      this.loading = true
      uni.showLoading({ title: '登录中...' })
      try {
        let data
        if (this.loginType === 'password') {
          data = await loginApi({ phone: this.phone, password: this.password })
        } else {
          data = await smsLoginApi({ phone: this.phone, code: this.code })
        }
        setToken(data.token)
        setUserInfo(data.userInfo || data.user)
        uni.hideLoading()
        uni.navigateBack()
      } catch (e) {
        uni.hideLoading()
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.page-login { min-height: 100vh; background: $gradient-header; }
.login-header { padding: 0 24rpx; }
.back-btn { width: 44rpx; height: 44rpx; margin-top: 16rpx; }
.login-content { padding: 80rpx $page-padding 0; }
.app-title { font-size: 56rpx; font-weight: bold; color: #FFFFFF; }
.app-subtitle { font-size: 28rpx; color: rgba(255,255,255,0.8); margin-top: 8rpx; }
.form-section { margin-top: 60rpx; }
.login-tabs { display: flex; margin-bottom: 30rpx; }
.login-tab { flex: 1; text-align: center; padding-bottom: 16rpx; border-bottom: 2rpx solid rgba(255,255,255,0.3); }
.login-tab.active { border-bottom-color: #FFFFFF; }
.login-tab .tab-text { font-size: 28rpx; color: rgba(255,255,255,0.6); }
.login-tab.active .tab-text { color: #FFFFFF; font-weight: bold; }
.code-row { display: flex; align-items: center; }
.code-input { flex: 1; margin-right: 16rpx; }
.code-btn { padding: 0 24rpx; height: 88rpx; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.2); border-radius: $radius-buy-btn; flex-shrink: 0; }
.code-btn-text { font-size: 26rpx; color: #FFFFFF; }
.input-group { margin-bottom: 30rpx; }
.input-label { font-size: 26rpx; color: rgba(255,255,255,0.9); margin-bottom: 12rpx; }
.input-field { height: 88rpx; background: rgba(255,255,255,0.2); border-radius: $radius-buy-btn; padding: 0 24rpx; font-size: 28rpx; color: #FFFFFF; }
.login-footer { display: flex; justify-content: space-between; margin-top: 30rpx; }
.footer-link { font-size: 26rpx; color: rgba(255,255,255,0.8); }
</style>
