import { get, put } from '@/utils/request'

export const getProfile = () => get('/user/profile')
export const updateProfile = (data) => put('/user/profile', data)
export const updatePassword = (data) => put('/user/password', data)
