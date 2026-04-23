const router = require('express').Router()
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const { User, UserRole, Role } = require('../models')

const generateToken = (payload) => jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN })

router.post('/send-code', (req, res) => {
  res.json({ code: 200, message: '验证码发送成功(模拟)', data: { code: '123456' } })
})

router.post('/register', async (req, res) => {
  try {
    const { phone, code, password } = req.body
    if (!phone || !password) return res.status(400).json({ code: 400, message: '参数不完整', data: null })
    const exists = await User.findOne({ where: { phone } })
    if (exists) return res.status(400).json({ code: 400, message: '手机号已注册', data: null })
    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await User.create({ phone, password: hashedPassword, nickname: `用户${phone.slice(-4)}` })
    const userRole = await Role.findOne({ where: { role_code: 'USER' } })
    if (userRole) await UserRole.create({ user_id: user.id, role_id: userRole.id })
    const token = generateToken({ id: user.id, phone: user.phone })
    res.json({ code: 200, message: '注册成功', data: { token, userInfo: { id: user.id, phone: user.phone, nickname: user.nickname } } })
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body
    if (!phone || !password) return res.status(400).json({ code: 400, message: '参数不完整', data: null })
    const user = await User.findOne({ where: { phone } })
    if (!user) return res.status(400).json({ code: 400, message: '用户不存在', data: null })
    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) return res.status(400).json({ code: 400, message: '密码错误', data: null })
    await user.update({ last_login_time: new Date() })
    const token = generateToken({ id: user.id, phone: user.phone })
    res.json({ code: 200, message: '登录成功', data: { token, userInfo: { id: user.id, phone: user.phone, nickname: user.nickname, avatar: user.avatar, isVip: user.is_vip } } })
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null })
  }
})

router.post('/sms-login', async (req, res) => {
  try {
    const { phone, code } = req.body
    if (!phone) return res.status(400).json({ code: 400, message: '参数不完整', data: null })
    let user = await User.findOne({ where: { phone } })
    if (!user) {
      const hashedPassword = await bcrypt.hash(phone, 10)
      user = await User.create({ phone, password: hashedPassword, nickname: `用户${phone.slice(-4)}` })
      const userRole = await Role.findOne({ where: { role_code: 'USER' } })
      if (userRole) await UserRole.create({ user_id: user.id, role_id: userRole.id })
    }
    await user.update({ last_login_time: new Date() })
    const token = generateToken({ id: user.id, phone: user.phone })
    res.json({ code: 200, message: '登录成功', data: { token, userInfo: { id: user.id, phone: user.phone, nickname: user.nickname, avatar: user.avatar, isVip: user.is_vip } } })
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null })
  }
})

router.post('/refresh-token', (req, res) => {
  const { refreshToken } = req.body
  if (!refreshToken) return res.status(401).json({ code: 401, message: '无refreshToken', data: null })
  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET)
    const token = generateToken({ id: decoded.id, phone: decoded.phone })
    res.json({ code: 200, message: '刷新成功', data: { token } })
  } catch (error) {
    res.status(401).json({ code: 401, message: 'refreshToken无效', data: null })
  }
})

module.exports = router
