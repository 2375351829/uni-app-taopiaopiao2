const TOKEN_KEY = 'token'
const USER_INFO_KEY = 'userInfo'
const REFRESH_TOKEN_KEY = 'refreshToken'

const getToken = () => {
  return uni.getStorageSync(TOKEN_KEY)
}

const setToken = (token) => {
  uni.setStorageSync(TOKEN_KEY, token)
}

const getRefreshToken = () => {
  return uni.getStorageSync(REFRESH_TOKEN_KEY)
}

const setRefreshToken = (token) => {
  uni.setStorageSync(REFRESH_TOKEN_KEY, token)
}

const getUserInfo = () => {
  return uni.getStorageSync(USER_INFO_KEY)
}

const setUserInfo = (info) => {
  uni.setStorageSync(USER_INFO_KEY, info)
}

const isLoggedIn = () => {
  return !!getToken()
}

const logout = () => {
  uni.removeStorageSync(TOKEN_KEY)
  uni.removeStorageSync(REFRESH_TOKEN_KEY)
  uni.removeStorageSync(USER_INFO_KEY)
}

export {
  getToken,
  setToken,
  getRefreshToken,
  setRefreshToken,
  getUserInfo,
  setUserInfo,
  isLoggedIn,
  logout
}
