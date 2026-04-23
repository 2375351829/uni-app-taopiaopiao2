import { post } from '@/utils/request'

export const sendCode = (data) => post('/auth/send-code', data)
export const register = (data) => post('/auth/register', data)
export const login = (data) => post('/auth/login', data)
export const smsLogin = (data) => post('/auth/sms-login', data)
export const refreshToken = (data) => post('/auth/refresh-token', data)
