import { getToken, getUserInfo, setUserInfo, isLoggedIn } from '@/utils/auth'
import { getLocation } from '@/utils/location'

const store = {
  state: {
    token: getToken(),
    userInfo: getUserInfo(),
    location: null,
    city: '重庆市'
  },

  async initLocation() {
    const location = await getLocation()
    this.state.location = location
    this.state.city = location.city
  },

  setUserInfo(info) {
    this.state.userInfo = info
    setUserInfo(info)
  },

  isLoggedIn() {
    return isLoggedIn()
  }
}

export default store
