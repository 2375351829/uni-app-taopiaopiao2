const router = require('express').Router()
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const { Admin, Role, Permission, Movie, Cinema, Hall, Schedule, Order, User, Coupon, Banner, OperationLog, sequelize, Director, Actor, UserCoupon } = require('../models')
const { adminAuth, checkPermission } = require('../middleware/auth')
const { Op } = require('sequelize')

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body
    const admin = await Admin.findOne({ where: { username }, include: [{ model: Role, as: 'role' }] })
    if (!admin) return res.status(400).json({ code: 400, message: '用户名或密码错误', data: null })
    const isMatch = await bcrypt.compare(password, admin.password)
    if (!isMatch) return res.status(400).json({ code: 400, message: '用户名或密码错误', data: null })
    let permissions = []
    if (admin.role && admin.role.permissions) {
      permissions = admin.role.permissions.map(p => p.permission_code)
    } else if (admin.role_id) {
      const roleWithPerms = await Role.findByPk(admin.role_id, { include: [{ model: Permission, as: 'permissions' }] })
      if (roleWithPerms && roleWithPerms.permissions) {
        permissions = roleWithPerms.permissions.map(p => p.permission_code)
      }
    }
    const token = jwt.sign({ id: admin.id, username: admin.username, roleId: admin.role_id }, process.env.JWT_SECRET, { expiresIn: '24h' })
    res.json({ code: 200, message: '登录成功', data: { token, admin: { id: admin.id, username: admin.username, realName: admin.real_name, role: admin.role, permissions } } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/dashboard', adminAuth, async (req, res) => {
  try {
    const todayBoxOffice = await Order.sum('pay_amount', { where: { status: { [Op.in]: [1, 2] }, pay_time: { [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0)) } } }) || 0
    const todayOrders = await Order.count({ where: { status: { [Op.in]: [1, 2] }, pay_time: { [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0)) } } })
    const totalUsers = await User.count()
    const totalMovies = await Movie.count()
    res.json({ code: 200, message: 'success', data: { todayBoxOffice, todayOrders, totalUsers, totalMovies } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/movies', adminAuth, async (req, res) => {
  try {
    const { page = 1, pageSize = 20, keyword } = req.query
    const where = {}
    if (keyword) where.title = { [Op.like]: `%${keyword}%` }
    const { count, rows } = await Movie.findAndCountAll({ where, order: [['id', 'DESC']], offset: (page - 1) * pageSize, limit: Number(pageSize) })
    res.json({ code: 200, message: 'success', data: { list: rows, total: count } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/movie/add', adminAuth, checkPermission('movie:add'), async (req, res) => {
  try {
    const movie = await Movie.create(req.body)
    res.json({ code: 200, message: '添加成功', data: movie })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.put('/movie/:id', adminAuth, checkPermission('movie:edit'), async (req, res) => {
  try {
    await Movie.update(req.body, { where: { id: req.params.id } })
    res.json({ code: 200, message: '更新成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.delete('/movie/:id', adminAuth, checkPermission('movie:delete'), async (req, res) => {
  try {
    await Movie.destroy({ where: { id: req.params.id } })
    res.json({ code: 200, message: '删除成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/directors', adminAuth, async (req, res) => {
  try {
    const directors = await Director.findAll({ order: [['id', 'DESC']] })
    res.json({ code: 200, message: 'success', data: directors })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/director/add', adminAuth, async (req, res) => {
  try {
    const director = await Director.create(req.body)
    res.json({ code: 200, message: '添加成功', data: director })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.put('/director/:id', adminAuth, async (req, res) => {
  try {
    await Director.update(req.body, { where: { id: req.params.id } })
    res.json({ code: 200, message: '更新成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.delete('/director/:id', adminAuth, async (req, res) => {
  try {
    await Director.destroy({ where: { id: req.params.id } })
    res.json({ code: 200, message: '删除成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/actors', adminAuth, async (req, res) => {
  try {
    const actors = await Actor.findAll({ order: [['id', 'DESC']] })
    res.json({ code: 200, message: 'success', data: actors })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/actor/add', adminAuth, async (req, res) => {
  try {
    const actor = await Actor.create(req.body)
    res.json({ code: 200, message: '添加成功', data: actor })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.put('/actor/:id', adminAuth, async (req, res) => {
  try {
    await Actor.update(req.body, { where: { id: req.params.id } })
    res.json({ code: 200, message: '更新成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.delete('/actor/:id', adminAuth, async (req, res) => {
  try {
    await Actor.destroy({ where: { id: req.params.id } })
    res.json({ code: 200, message: '删除成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/cinemas', adminAuth, async (req, res) => {
  try {
    const { page = 1, pageSize = 20 } = req.query
    const { count, rows } = await Cinema.findAndCountAll({ order: [['id', 'DESC']], offset: (page - 1) * pageSize, limit: Number(pageSize) })
    res.json({ code: 200, message: 'success', data: { list: rows, total: count } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/cinema/add', adminAuth, checkPermission('cinema:add'), async (req, res) => {
  try {
    const cinema = await Cinema.create(req.body)
    res.json({ code: 200, message: '添加成功', data: cinema })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.put('/cinema/:id', adminAuth, checkPermission('cinema:edit'), async (req, res) => {
  try {
    await Cinema.update(req.body, { where: { id: req.params.id } })
    res.json({ code: 200, message: '更新成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.delete('/cinema/:id', adminAuth, checkPermission('cinema:delete'), async (req, res) => {
  try {
    await Cinema.destroy({ where: { id: req.params.id } })
    res.json({ code: 200, message: '删除成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/halls', adminAuth, async (req, res) => {
  try {
    const { cinemaId } = req.query
    const where = {}
    if (cinemaId) where.cinema_id = cinemaId
    const halls = await Hall.findAll({ where, include: [{ model: Cinema, as: 'cinema', attributes: ['id', 'name'] }], order: [['id', 'DESC']] })
    res.json({ code: 200, message: 'success', data: halls })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/hall/add', adminAuth, checkPermission('cinema:add'), async (req, res) => {
  try {
    const hall = await Hall.create(req.body)
    res.json({ code: 200, message: '添加成功', data: hall })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.put('/hall/:id', adminAuth, checkPermission('cinema:edit'), async (req, res) => {
  try {
    await Hall.update(req.body, { where: { id: req.params.id } })
    res.json({ code: 200, message: '更新成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.delete('/hall/:id', adminAuth, checkPermission('cinema:delete'), async (req, res) => {
  try {
    await Hall.destroy({ where: { id: req.params.id } })
    res.json({ code: 200, message: '删除成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/schedules', adminAuth, async (req, res) => {
  try {
    const { cinemaId, movieId, date, page = 1, pageSize = 20 } = req.query
    const where = {}
    if (cinemaId) where.cinema_id = cinemaId
    if (movieId) where.movie_id = movieId
    if (date) where.show_date = date
    const { count, rows } = await Schedule.findAndCountAll({
      where, include: [
        { model: Movie, as: 'movie', attributes: ['id', 'title', 'poster_url'] },
        { model: Cinema, as: 'cinema', attributes: ['id', 'name'] },
        { model: Hall, as: 'hall', attributes: ['id', 'name'] }
      ],
      order: [['show_date', 'DESC'], ['show_time', 'ASC']],
      offset: (page - 1) * pageSize, limit: Number(pageSize)
    })
    res.json({ code: 200, message: 'success', data: { list: rows, total: count } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/schedule/add', adminAuth, checkPermission('schedule:add'), async (req, res) => {
  try {
    const { hall_id, show_date, show_time, end_time } = req.body
    const conflict = await Schedule.findOne({
      where: { hall_id, show_date, [Op.or]: [
        { show_time: { [Op.between]: [show_time, end_time] } },
        { end_time: { [Op.between]: [show_time, end_time] } },
        { [Op.and]: [{ show_time: { [Op.lte]: show_time } }, { end_time: { [Op.gte]: end_time } }] }
      ]}
    })
    if (conflict) return res.status(400).json({ code: 400, message: '该影厅此时段已有排片，存在冲突', data: null })
    const schedule = await Schedule.create(req.body)
    res.json({ code: 200, message: '添加成功', data: schedule })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/schedule/batch', adminAuth, checkPermission('schedule:add'), async (req, res) => {
  try {
    const { schedules } = req.body
    const results = []
    for (const item of schedules) {
      const conflict = await Schedule.findOne({
        where: { hall_id: item.hall_id, show_date: item.show_date, [Op.or]: [
          { show_time: { [Op.between]: [item.show_time, item.end_time] } },
          { end_time: { [Op.between]: [item.show_time, item.end_time] } }
        ]}
      })
      if (!conflict) {
        const s = await Schedule.create(item)
        results.push(s)
      }
    }
    res.json({ code: 200, message: `成功添加${results.length}条排片`, data: results })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.delete('/schedule/:id', adminAuth, checkPermission('schedule:delete'), async (req, res) => {
  try {
    await Schedule.destroy({ where: { id: req.params.id } })
    res.json({ code: 200, message: '删除成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/orders', adminAuth, async (req, res) => {
  try {
    const { status, page = 1, pageSize = 20 } = req.query
    const where = {}
    if (status !== undefined) where.status = status
    const { count, rows } = await Order.findAndCountAll({ where, include: [{ model: User, as: 'user', attributes: ['id', 'nickname', 'phone'] }], order: [['created_at', 'DESC']], offset: (page - 1) * pageSize, limit: Number(pageSize) })
    res.json({ code: 200, message: 'success', data: { list: rows, total: count } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/order/:id/refund', adminAuth, checkPermission('order:refund'), async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id)
    if (!order) return res.status(404).json({ code: 404, message: '订单不存在', data: null })
    await order.update({ status: 4, cancel_time: new Date() })
    await sequelize.models.ScheduleSeat.update({ status: 0 }, { where: { schedule_id: order.schedule_id, status: 1 } })
    res.json({ code: 200, message: '退款成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/users', adminAuth, async (req, res) => {
  try {
    const { page = 1, pageSize = 20 } = req.query
    const { count, rows } = await User.findAndCountAll({ attributes: { exclude: ['password'] }, order: [['id', 'DESC']], offset: (page - 1) * pageSize, limit: Number(pageSize) })
    res.json({ code: 200, message: 'success', data: { list: rows, total: count } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.put('/user/:id/role', adminAuth, checkPermission('user:edit'), async (req, res) => {
  try {
    const { role_id } = req.body
    await User.update({ role_id }, { where: { id: req.params.id } })
    res.json({ code: 200, message: '角色更新成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.put('/user/:id/vip', adminAuth, checkPermission('user:edit'), async (req, res) => {
  try {
    const { is_vip, vip_expire_time } = req.body
    await User.update({ is_vip, vip_expire_time: vip_expire_time || null }, { where: { id: req.params.id } })
    res.json({ code: 200, message: 'VIP状态更新成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.put('/user/:id/status', adminAuth, checkPermission('user:edit'), async (req, res) => {
  try {
    const { status } = req.body
    await User.update({ status }, { where: { id: req.params.id } })
    res.json({ code: 200, message: '状态更新成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.put('/user/:id', adminAuth, checkPermission('user:edit'), async (req, res) => {
  try {
    const { nickname, avatar, gender, birthday, phone } = req.body
    await User.update({ nickname, avatar, gender, birthday, phone }, { where: { id: req.params.id } })
    res.json({ code: 200, message: '用户信息更新成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.put('/user/:id/password', adminAuth, checkPermission('user:edit'), async (req, res) => {
  try {
    const { password } = req.body
    if (!password || password.length < 6) return res.status(400).json({ code: 400, message: '密码至少6位', data: null })
    const hashedPassword = await bcrypt.hash(password, 10)
    await User.update({ password: hashedPassword }, { where: { id: req.params.id } })
    res.json({ code: 200, message: '密码重置成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/coupons', adminAuth, async (req, res) => {
  try {
    const coupons = await Coupon.findAll({ order: [['id', 'DESC']] })
    res.json({ code: 200, message: 'success', data: coupons })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/coupon/add', adminAuth, checkPermission('coupon:add'), async (req, res) => {
  try {
    const coupon = await Coupon.create(req.body)
    res.json({ code: 200, message: '添加成功', data: coupon })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.put('/coupon/:id', adminAuth, checkPermission('coupon:edit'), async (req, res) => {
  try {
    await Coupon.update(req.body, { where: { id: req.params.id } })
    res.json({ code: 200, message: '更新成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.delete('/coupon/:id', adminAuth, checkPermission('coupon:delete'), async (req, res) => {
  try {
    await Coupon.destroy({ where: { id: req.params.id } })
    res.json({ code: 200, message: '删除成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/coupon/:id/distribute', adminAuth, checkPermission('coupon:edit'), async (req, res) => {
  try {
    const { userIds } = req.body
    const coupon = await Coupon.findByPk(req.params.id)
    if (!coupon) return res.status(404).json({ code: 404, message: '优惠券不存在', data: null })
    const records = userIds.map(uid => ({ user_id: uid, coupon_id: coupon.id, status: 0 }))
    await UserCoupon.bulkCreate(records)
    await coupon.update({ remain_count: coupon.remain_count - userIds.length })
    res.json({ code: 200, message: '发放成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/banners', adminAuth, async (req, res) => {
  try {
    const banners = await Banner.findAll({ order: [['sort_order', 'ASC']] })
    res.json({ code: 200, message: 'success', data: banners })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/banner/add', adminAuth, async (req, res) => {
  try {
    const banner = await Banner.create(req.body)
    res.json({ code: 200, message: '添加成功', data: banner })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.put('/banner/:id', adminAuth, async (req, res) => {
  try {
    await Banner.update(req.body, { where: { id: req.params.id } })
    res.json({ code: 200, message: '更新成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.delete('/banner/:id', adminAuth, async (req, res) => {
  try {
    await Banner.destroy({ where: { id: req.params.id } })
    res.json({ code: 200, message: '删除成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/roles', adminAuth, async (req, res) => {
  try {
    const roles = await Role.findAll({ include: [{ model: Permission, as: 'permissions' }] })
    res.json({ code: 200, message: 'success', data: roles })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/role/add', adminAuth, checkPermission('system:role'), async (req, res) => {
  try {
    const role = await Role.create(req.body)
    res.json({ code: 200, message: '添加成功', data: role })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.put('/role/:id', adminAuth, checkPermission('system:role'), async (req, res) => {
  try {
    await Role.update(req.body, { where: { id: req.params.id } })
    res.json({ code: 200, message: '更新成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.put('/role/:id/permissions', adminAuth, checkPermission('system:role'), async (req, res) => {
  try {
    const { permissionIds } = req.body
    const role = await Role.findByPk(req.params.id)
    if (!role) return res.status(404).json({ code: 404, message: '角色不存在', data: null })
    await role.setPermissions(permissionIds)
    res.json({ code: 200, message: '权限更新成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.delete('/role/:id', adminAuth, checkPermission('system:role'), async (req, res) => {
  try {
    await Role.destroy({ where: { id: req.params.id } })
    res.json({ code: 200, message: '删除成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/permissions', adminAuth, async (req, res) => {
  try {
    const permissions = await Permission.findAll({ order: [['sort_order', 'ASC']] })
    res.json({ code: 200, message: 'success', data: permissions })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/admins', adminAuth, checkPermission('system:admin'), async (req, res) => {
  try {
    const admins = await Admin.findAll({ include: [{ model: Role, as: 'role', attributes: ['id', 'role_name'] }], attributes: { exclude: ['password'] } })
    res.json({ code: 200, message: 'success', data: admins })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/admin/add', adminAuth, checkPermission('system:admin'), async (req, res) => {
  try {
    const { username, password, real_name, role_id } = req.body
    const hashedPassword = await bcrypt.hash(password, 10)
    const admin = await Admin.create({ username, password: hashedPassword, real_name, role_id })
    res.json({ code: 200, message: '添加成功', data: { id: admin.id, username: admin.username } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.put('/admin/:id', adminAuth, checkPermission('system:admin'), async (req, res) => {
  try {
    const updateData = { ...req.body }
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10)
    } else {
      delete updateData.password
    }
    await Admin.update(updateData, { where: { id: req.params.id } })
    res.json({ code: 200, message: '更新成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.delete('/admin/:id', adminAuth, checkPermission('system:admin'), async (req, res) => {
  try {
    await Admin.destroy({ where: { id: req.params.id } })
    res.json({ code: 200, message: '删除成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/logs', adminAuth, async (req, res) => {
  try {
    const { page = 1, pageSize = 20 } = req.query
    const { count, rows } = await OperationLog.findAndCountAll({ order: [['created_at', 'DESC']], offset: (page - 1) * pageSize, limit: Number(pageSize) })
    res.json({ code: 200, message: 'success', data: { list: rows, total: count } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

module.exports = router
