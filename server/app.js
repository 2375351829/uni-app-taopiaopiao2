require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')
const { sequelize } = require('./models')

const authRoutes = require('./routes/auth')
const movieRoutes = require('./routes/movie')
const cinemaRoutes = require('./routes/cinema')
const scheduleRoutes = require('./routes/schedule')
const orderRoutes = require('./routes/order')
const couponRoutes = require('./routes/coupon')
const homeRoutes = require('./routes/home')
const userRoutes = require('./routes/user')
const adminRoutes = require('./routes/admin')

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))
app.use('/assets', express.static(path.join(__dirname, 'assets')))
app.use('/admin/assets', express.static(path.join(__dirname, 'assets')))
app.use('/admin', express.static(path.join(__dirname, 'public', 'admin')))

app.use('/api/auth', authRoutes)
app.use('/api/movie', movieRoutes)
app.use('/api/cinema', cinemaRoutes)
app.use('/api/schedule', scheduleRoutes)
app.use('/api/order', orderRoutes)
app.use('/api/coupon', couponRoutes)
app.use('/api/home', homeRoutes)
app.use('/api/user', userRoutes)
app.use('/api/admin', adminRoutes)

app.get('/admin/*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin', 'index.html'))
})

app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ code: 500, message: err.message || '服务器内部错误', data: null })
})

const start = async () => {
  try {
    await sequelize.authenticate()
    console.log('数据库连接成功')
    await sequelize.sync()
    console.log('数据库同步完成')
    await seedData()
    app.listen(PORT, () => {
      console.log(`服务器运行在 http://localhost:${PORT}`)
      console.log(`管理后台地址 http://localhost:${PORT}/admin`)
    })
  } catch (error) {
    console.error('启动失败:', error)
  }
}

const seedData = async () => {
  const { User, Role, UserRole } = require('./models')
  const bcrypt = require('bcryptjs')
  const userCount = await User.count()
  if (userCount === 0) {
    const hashedPassword = await bcrypt.hash('123456', 10)
    await User.create({ phone: '13800000001', password: hashedPassword, nickname: '影迷小王', is_vip: 1 })
    await User.create({ phone: '13800000002', password: hashedPassword, nickname: '电影达人', is_vip: 0 })
    await User.create({ phone: '13900000001', password: hashedPassword, nickname: '观影爱好者', is_vip: 0 })
    const userRole = await Role.findOne({ where: { role_code: 'USER' } })
    if (userRole) {
      const users = await User.findAll()
      for (const u of users) await UserRole.findOrCreate({ where: { user_id: u.id, role_id: userRole.id }, defaults: { user_id: u.id, role_id: userRole.id } })
    }
    console.log('种子用户数据已创建')
  }
}

start()
