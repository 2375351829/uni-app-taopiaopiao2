import { get, post } from '@/utils/request'

export const getNowPlaying = (data) => get('/movie/now-playing', data)
export const getComingSoon = (data) => get('/movie/coming-soon', data)
export const getMovieDetail = (id) => get(`/movie/${id}`)
export const searchMovie = (data) => get('/movie/search', data)
export const getMovieList = (data) => get('/movie/list', data)
export const toggleWish = (id, data) => post(`/movie/${id}/wish`, data)
export const getMovieReviews = (id, data) => get(`/movie/${id}/reviews`, data)
export const submitReview = (id, data) => post(`/movie/${id}/reviews`, data)
