const formatDate = (dateStr, format = 'YYYY-MM-DD') => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
}

const formatDistance = (km) => {
  if (km === null || km === undefined) return ''
  if (km < 1) {
    return `${Math.round(km * 1000)}m`
  }
  return `${km.toFixed(1)}km`
}

const formatMoney = (amount, prefix = '¥') => {
  if (amount === null || amount === undefined) return ''
  return `${prefix}${Number(amount).toFixed(2)}`
}

const formatRating = (rating) => {
  if (!rating && rating !== 0) return '暂无评分'
  return Number(rating).toFixed(1)
}

const formatBoxOffice = (amount) => {
  if (!amount) return ''
  if (amount >= 100000000) {
    return `${(amount / 100000000).toFixed(2)}亿`
  }
  if (amount >= 10000) {
    return `${(amount / 10000).toFixed(0)}万`
  }
  return `${amount}`
}

const formatWishCount = (count) => {
  if (!count) return ''
  if (count >= 10000) {
    return `${(count / 10000).toFixed(1)}万人想看`
  }
  return `${count}人想看`
}

const formatDuration = (minutes) => {
  if (!minutes) return '待定'
  return `${minutes}分钟`
}

const formatReleaseDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${month}月${day}日`
}

export {
  formatDate,
  formatDistance,
  formatMoney,
  formatRating,
  formatBoxOffice,
  formatWishCount,
  formatDuration,
  formatReleaseDate
}
