const router = require('express').Router()
const { Coupon, UserCoupon } = require('../models')
const { auth } = require('../middleware/auth')

router.get('/my', auth, async (req, res) => {
  try {
    const { status, page = 1, pageSize = 10 } = req.query
    const where = { user_id: req.user.id }
    if (status !== undefined) where.status = status
    const { count, rows } = await UserCoupon.findAndCountAll({ where, include: [{ model: Coupon, as: 'coupon' }], order: [['created_at', 'DESC']], offset: (page - 1) * pageSize, limit: Number(pageSize) })
    res.json({ code: 200, message: 'success', data: { list: rows, total: count } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/:id/receive', auth, async (req, res) => {
  try {
    const coupon = await Coupon.findByPk(req.params.id)
    if (!coupon) return res.status(404).json({ code: 404, message: '优惠券不存在', data: null })
    if (coupon.remain_count <= 0) return res.status(400).json({ code: 400, message: '优惠券已领完', data: null })
    const existing = await UserCoupon.findOne({ where: { user_id: req.user.id, coupon_id: coupon.id } })
    if (existing) return res.status(400).json({ code: 400, message: '已领取', data: null })
    await UserCoupon.create({ user_id: req.user.id, coupon_id: coupon.id, status: 0 })
    await coupon.decrement('remain_count')
    res.json({ code: 200, message: '领取成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

module.exports = router
