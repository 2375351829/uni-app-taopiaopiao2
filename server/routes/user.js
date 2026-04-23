const router = require('express').Router()
const { User } = require('../models')
const { auth } = require('../middleware/auth')

router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, { attributes: { exclude: ['password'] } })
    res.json({ code: 200, message: 'success', data: user })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.put('/profile', auth, async (req, res) => {
  try {
    const { nickname, avatar, gender, birthday } = req.body
    await User.update({ nickname, avatar, gender, birthday }, { where: { id: req.user.id } })
    res.json({ code: 200, message: '更新成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.put('/password', auth, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body
    const user = await User.findByPk(req.user.id)
    const bcrypt = require('bcryptjs')
    const isMatch = await bcrypt.compare(oldPassword, user.password)
    if (!isMatch) return res.status(400).json({ code: 400, message: '原密码错误', data: null })
    await user.update({ password: await bcrypt.hash(newPassword, 10) })
    res.json({ code: 200, message: '密码修改成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

module.exports = router
