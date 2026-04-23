const router = require('express').Router()
const { Schedule, ScheduleSeat, Seat, Hall, Movie } = require('../models')
const { auth } = require('../middleware/auth')

router.get('/list', async (req, res) => {
  try {
    const { movieId, cinemaId, date, page = 1, pageSize = 20 } = req.query
    const where = {}
    if (movieId) where.movie_id = movieId
    if (cinemaId) where.cinema_id = cinemaId
    if (date) where.show_date = date
    const schedules = await Schedule.findAll({ where, include: [{ model: Hall, as: 'hall' }, { model: Movie, as: 'movie', attributes: ['id', 'title', 'poster_url'] }], order: [['show_time', 'ASC']] })
    res.json({ code: 200, message: 'success', data: schedules })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/:id/seats', async (req, res) => {
  try {
    const scheduleSeats = await ScheduleSeat.findAll({ where: { schedule_id: req.params.id } })
    const schedule = await Schedule.findByPk(req.params.id, { include: [{ model: Hall, as: 'hall', include: [{ model: Seat, as: 'seats' }] }] })
    res.json({ code: 200, message: 'success', data: { schedule, seats: scheduleSeats, hallSeats: schedule?.hall?.seats || [] } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/:id/seats/lock', auth, async (req, res) => {
  try {
    const { seatIds } = req.body
    const expire = new Date(Date.now() + 15 * 60 * 1000)
    await ScheduleSeat.update({ status: 2, order_id: null, lock_expire: expire }, { where: { schedule_id: req.params.id, id: { [require('sequelize').Op.in]: seatIds }, status: 0 } })
    res.json({ code: 200, message: '锁定成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/:id/seats/unlock', auth, async (req, res) => {
  try {
    const { seatIds } = req.body
    await ScheduleSeat.update({ status: 0, order_id: null, lock_expire: null }, { where: { schedule_id: req.params.id, id: { [require('sequelize').Op.in]: seatIds }, status: 2 } })
    res.json({ code: 200, message: '释放成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

module.exports = router
