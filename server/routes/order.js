const router = require('express').Router()
const { Order, OrderItem, ScheduleSeat, Schedule, UserCoupon, Coupon } = require('../models')
const { auth } = require('../middleware/auth')
const { sequelize } = require('../models')

router.post('/create', auth, async (req, res) => {
  const t = await sequelize.transaction()
  try {
    const { scheduleId, seatIds, couponId, phone } = req.body
    const schedule = await Schedule.findByPk(scheduleId, { transaction: t })
    if (!schedule) { await t.rollback(); return res.status(400).json({ code: 400, message: '场次不存在', data: null }) }
    const seats = await ScheduleSeat.findAll({ where: { schedule_id: scheduleId, id: { [require('sequelize').Op.in]: seatIds }, status: 0 }, transaction: t })
    if (seats.length !== seatIds.length) { await t.rollback(); return res.status(400).json({ code: 400, message: '座位不可用', data: null }) }
    const totalAmount = seats.length * Number(schedule.price)
    let discountAmount = 0
    if (couponId) {
      const uc = await UserCoupon.findOne({ where: { user_id: req.user.id, coupon_id: couponId, status: 0 }, transaction: t })
      if (uc) { discountAmount = Number((await Coupon.findByPk(couponId)).value); await uc.update({ status: 1, used_time: new Date() }, { transaction: t }) }
    }
    const orderNo = `ORD${Date.now()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`
    const order = await Order.create({
      order_no: orderNo, user_id: req.user.id, schedule_id: scheduleId,
      movie_id: schedule.movie_id, cinema_id: schedule.cinema_id, hall_id: schedule.hall_id,
      show_date: schedule.show_date, show_time: schedule.show_time,
      coupon_id: couponId || null,
      total_amount: totalAmount, discount_amount: discountAmount, pay_amount: totalAmount - discountAmount,
      ticket_count: seats.length, status: 0, phone
    }, { transaction: t })
    for (const seat of seats) {
      await OrderItem.create({ order_id: order.id, schedule_seat_id: seat.id, seat_row: seat.seat_row || 0, seat_col: seat.seat_col || 0, price: schedule.price }, { transaction: t })
      await seat.update({ status: 2, lock_expire: new Date(Date.now() + 15 * 60 * 1000) }, { transaction: t })
    }
    await t.commit()
    res.json({ code: 200, message: '创建成功', data: order })
  } catch (error) { await t.rollback(); res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/available-coupons', auth, async (req, res) => {
  try {
    const { amount } = req.query
    const coupons = await UserCoupon.findAll({ where: { user_id: req.user.id, status: 0 }, include: [{ model: Coupon, as: 'coupon' }] })
    res.json({ code: 200, message: 'success', data: coupons })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/:id/pay', auth, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id)
    if (!order || order.user_id !== req.user.id) return res.status(400).json({ code: 400, message: '订单不存在', data: null })
    if (order.status !== 0) return res.status(400).json({ code: 400, message: '订单状态不正确', data: null })
    const ticketCode = `${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)}`
    await order.update({ status: 1, pay_time: new Date(), ticket_code: ticketCode })
    await ScheduleSeat.update({ status: 1 }, { where: { schedule_id: order.schedule_id, order_id: null, status: 2 } })
    res.json({ code: 200, message: '支付成功', data: { orderId: order.id, ticketCode } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/:id/cancel', auth, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id)
    if (!order || order.user_id !== req.user.id) return res.status(400).json({ code: 400, message: '订单不存在', data: null })
    if (order.status !== 0) return res.status(400).json({ code: 400, message: '订单状态不正确', data: null })
    await order.update({ status: 3, cancel_time: new Date() })
    await ScheduleSeat.update({ status: 0, lock_expire: null }, { where: { schedule_id: order.schedule_id, status: 2 } })
    res.json({ code: 200, message: '取消成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/list', auth, async (req, res) => {
  try {
    const { status, page = 1, pageSize = 10 } = req.query
    const where = { user_id: req.user.id }
    if (status !== undefined) where.status = status
    const { count, rows } = await Order.findAndCountAll({ where, include: [{ model: Schedule, as: 'schedule' }], order: [['created_at', 'DESC']], offset: (page - 1) * pageSize, limit: Number(pageSize) })
    res.json({ code: 200, message: 'success', data: { list: rows, total: count } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, { include: [{ model: OrderItem, as: 'items' }, { model: Schedule, as: 'schedule' }] })
    if (!order) return res.status(404).json({ code: 404, message: '订单不存在', data: null })
    res.json({ code: 200, message: 'success', data: order })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

module.exports = router
