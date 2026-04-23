import { get, post } from '@/utils/request'

export const createOrder = (data) => post('/order/create', data)
export const getAvailableCoupons = (data) => get('/order/available-coupons', data)
export const payOrder = (id) => post(`/order/${id}/pay`)
export const cancelOrder = (id) => post(`/order/${id}/cancel`)
export const getOrderDetail = (id) => get(`/order/${id}`)
export const getOrderList = (data) => get('/order/list', data)
