<template>
  <view class="page-register">
    <view class="form-section">
      <view class="input-group">
        <text class="input-label">手机号</text>
        <input class="input-field" type="number" v-model="phone" placeholder="请输入手机号" maxlength="11" />
      </view>
      <view class="input-group">
        <text class="input-label">验证码</text>
        <view class="code-row">
          <input class="input-field code-input" type="number" v-model="code" placeholder="请输入验证码" maxlength="6" />
          <view class="code-btn" @tap="sendCode"><text class="code-btn-text">{{ codeText }}</text></view>
        </view>
      </view>
      <view class="input-group">
        <text class="input-label">密码</text>
        <input class="input-field" type="text" v-model="password" placeholder="请设置密码(6-20位)" password />
      </view>
      <GradientButton text="注册" type="buy" height="88rpx" fontSize="32rpx" @tap="doRegister" />
    </view>
    <view class="register-footer">
      <text class="footer-link" @tap="goLogin">已有账号？去登录</text>
    </view>
  </view>
</template>

<script>
import GradientButton from '@/components/common/GradientButton.vue'
import { setToken, setUserInfo } from '@/utils/auth'
import { sendCode as sendCodeApi, register as registerApi } from '@/api/modules/auth'
export default {
  components: { GradientButton },
  data() {
    return { phone: '', code: '', password: '', codeText: '获取验证码', countdown: 0, timer: null, loading: false }
  },
  onUnload() { if (this.timer) clearInterval(this.timer) },
  methods: {
    goLogin() { uni.navigateBack() },
    sendCode() {
      if (this.countdown > 0 || !this.phone) return
      this.countdown = 60
      this.timer = setInterval(() => {
        this.countdown--
        this.codeText = `${this.countdown}s`
        if (this.countdown <= 0) { clearInterval(this.timer); this.codeText = '获取验证码' }
      }, 1000)
      sendCodeApi({ phone: this.phone }).then(() => {
        uni.showToast({ title: '验证码已发送', icon: 'none' })
      }).catch(() => {})
    },
    async doRegister() {
      if (!this.phone || !this.code || !this.password) {
        uni.showToast({ title: '请填写完整信息', icon: 'none' }); return
      }
      if (this.loading) return
      this.loading = true
      uni.showLoading({ title: '注册中...' })
      try {
        const data = await registerApi({ phone: this.phone, code: this.code, password: this.password })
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
.page-register { min-height: 100vh; background: $page-bg; padding: 40rpx $page-padding; }
.form-section { background: $card-bg; border-radius: $radius-card; padding: 40rpx 30rpx; }
.input-group { margin-bottom: 30rpx; }
.input-label { font-size: 26rpx; color: $text-secondary; margin-bottom: 12rpx; }
.input-field { height: 88rpx; background: $page-bg; border-radius: $radius-buy-btn; padding: 0 24rpx; font-size: 28rpx; color: $text-primary; }
.code-row { display: flex; align-items: center; }
.code-input { flex: 1; margin-right: 16rpx; }
.code-btn { padding: 0 24rpx; height: 88rpx; display: flex; align-items: center; justify-content: center; background: rgba($brand-pink, 0.1); border-radius: $radius-buy-btn; flex-shrink: 0; }
.code-btn-text { font-size: 26rpx; color: $brand-pink; }
.register-footer { text-align: center; margin-top: 30rpx; }
.footer-link { font-size: 26rpx; color: $brand-pink; }
</style>
