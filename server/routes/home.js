const router = require('express').Router()
const { Banner, Movie } = require('../models')

router.get('/banners', async (req, res) => {
  try {
    const banners = await Banner.findAll({ where: { status: 1 }, order: [['sort_order', 'ASC']] })
    res.json({ code: 200, message: 'success', data: banners })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/hot-movies', async (req, res) => {
  try {
    const movies = await Movie.findAll({ where: { status: 2 }, order: [['rating', 'DESC']], limit: 10 })
    res.json({ code: 200, message: 'success', data: movies })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/coming-movies', async (req, res) => {
  try {
    const movies = await Movie.findAll({ where: { status: 1 }, order: [['release_date', 'ASC']], limit: 10 })
    res.json({ code: 200, message: 'success', data: movies })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

module.exports = router
