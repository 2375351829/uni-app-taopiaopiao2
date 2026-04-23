const router = require('express').Router()
const { Cinema, Hall, Schedule, Movie } = require('../models')
const { Op } = require('sequelize')

router.get('/list', async (req, res) => {
  try {
    const { page = 1, pageSize = 10 } = req.query
    const { count, rows } = await Cinema.findAndCountAll({
      where: { status: 1 },
      order: [['rating', 'DESC']],
      offset: (page - 1) * pageSize, limit: Number(pageSize)
    })
    res.json({ code: 200, message: 'success', data: { list: rows, total: count } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/nearby', async (req, res) => {
  try {
    const { lat, lng, radius = 10, page = 1, pageSize = 10 } = req.query
    const cinemas = await Cinema.findAll({ where: { status: 1 }, order: [['rating', 'DESC']] })
    const list = cinemas.map(c => {
      const dist = getDistance(Number(lat), Number(lng), Number(c.latitude), Number(c.longitude))
      return { ...c.toJSON(), distance: Number(dist.toFixed(1)) }
    }).filter(c => c.distance <= radius).sort((a, b) => a.distance - b.distance)
    res.json({ code: 200, message: 'success', data: { list: list.slice((page - 1) * pageSize, page * pageSize), total: list.length } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/:id', async (req, res) => {
  try {
    const cinema = await Cinema.findByPk(req.params.id, { include: [{ model: Hall, as: 'halls' }] })
    if (!cinema) return res.status(404).json({ code: 404, message: '影院不存在', data: null })
    res.json({ code: 200, message: 'success', data: cinema })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/:id/schedules', async (req, res) => {
  try {
    const { date } = req.query
    const where = { cinema_id: req.params.id }
    if (date) where.show_date = date
    const schedules = await Schedule.findAll({ where, include: [{ model: Movie, as: 'movie', attributes: ['id', 'title', 'poster_url'] }, { model: Hall, as: 'hall', attributes: ['id', 'name', 'hall_type'] }], order: [['show_time', 'ASC']] })
    res.json({ code: 200, message: 'success', data: schedules })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/:id/movies', async (req, res) => {
  try {
    const schedules = await Schedule.findAll({
      where: { cinema_id: req.params.id },
      attributes: ['movie_id'],
      group: ['movie_id'],
      include: [{ model: Movie, as: 'movie' }]
    })
    const movies = schedules.map(s => s.movie).filter(Boolean)
    res.json({ code: 200, message: 'success', data: movies })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

function getDistance(lat1, lng1, lat2, lng2) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

module.exports = router
