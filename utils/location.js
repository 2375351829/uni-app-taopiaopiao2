const LOCATION_KEY = 'userLocation'
const DEFAULT_LATITUDE = 29.666181
const DEFAULT_LONGITUDE = 106.610257
const DEFAULT_CITY = '重庆市'

const getLocation = () => {
  return new Promise((resolve) => {
    const cached = uni.getStorageSync(LOCATION_KEY)
    if (cached) {
      resolve(cached)
      return
    }
    uni.getLocation({
      type: 'gcj02',
      success: (res) => {
        const location = {
          latitude: res.latitude,
          longitude: res.longitude,
          city: DEFAULT_CITY
        }
        uni.setStorageSync(LOCATION_KEY, location)
        resolve(location)
      },
      fail: () => {
        const location = {
          latitude: DEFAULT_LATITUDE,
          longitude: DEFAULT_LONGITUDE,
          city: DEFAULT_CITY
        }
        uni.setStorageSync(LOCATION_KEY, location)
        resolve(location)
      }
    })
  })
}

const getDefaultLocation = () => ({
  latitude: DEFAULT_LATITUDE,
  longitude: DEFAULT_LONGITUDE,
  city: DEFAULT_CITY
})

const clearLocation = () => {
  uni.removeStorageSync(LOCATION_KEY)
}

export {
  getLocation,
  getDefaultLocation,
  clearLocation,
  DEFAULT_LATITUDE,
  DEFAULT_LONGITUDE,
  DEFAULT_CITY
}
