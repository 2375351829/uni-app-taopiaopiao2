import { get, post } from '@/utils/request'

export const getScheduleList = (data) => get('/schedule/list', data)
export const getScheduleSeats = (id) => get(`/schedule/${id}/seats`)
export const lockSeats = (id, data) => post(`/schedule/${id}/seats/lock`, data)
export const unlockSeats = (id, data) => post(`/schedule/${id}/seats/unlock`, data)
