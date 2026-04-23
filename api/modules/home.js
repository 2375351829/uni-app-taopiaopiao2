import { get } from '@/utils/request'

export const getBanners = () => get('/home/banners')
export const getHotMovies = (data) => get('/home/hot-movies', data)
export const getComingMovies = (data) => get('/home/coming-movies', data)
