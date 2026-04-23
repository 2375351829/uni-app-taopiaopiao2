import { get, post } from '@/utils/request'

export const getMyCoupons = (data) => get('/coupon/my', data)
export const receiveCoupon = (id) => post(`/coupon/${id}/receive`)
