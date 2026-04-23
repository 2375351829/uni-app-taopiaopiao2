import { get } from '@/utils/request'

export const getCinemaList = (data) => get('/cinema/list', data)
export const getNearbyCinemas = (data) => get('/cinema/nearby', data)
export const getCinemaDetail = (id) => get(`/cinema/${id}`)
export const getCinemaSchedules = (id, data) => get(`/cinema/${id}/schedules`, data)
export const getCinemaMovies = (id) => get(`/cinema/${id}/movies`)
