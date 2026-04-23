const router = require('express').Router()
const { Movie, Director, Actor, MovieDirector, MovieActor, MovieImage, Review, WishList } = require('../models')
const { auth } = require('../middleware/auth')

router.get('/now-playing', async (req, res) => {
  try {
    const { page = 1, pageSize = 10 } = req.query
    const { count, rows } = await Movie.findAndCountAll({
      where: { status: 2 },
      order: [['sort_id', 'DESC'], ['rating', 'DESC']],
      offset: (page - 1) * pageSize, limit: Number(pageSize)
    })
    res.json({ code: 200, message: 'success', data: { list: rows, total: count, page: Number(page), pageSize: Number(pageSize) } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/coming-soon', async (req, res) => {
  try {
    const { page = 1, pageSize = 10 } = req.query
    const { count, rows } = await Movie.findAndCountAll({
      where: { status: 1 },
      order: [['release_date', 'ASC']],
      offset: (page - 1) * pageSize, limit: Number(pageSize)
    })
    res.json({ code: 200, message: 'success', data: { list: rows, total: count, page: Number(page), pageSize: Number(pageSize) } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/search', async (req, res) => {
  try {
    const { keyword, page = 1, pageSize = 10 } = req.query
    if (!keyword) return res.json({ code: 200, message: 'success', data: { list: [], total: 0 } })
    const { count, rows } = await Movie.findAndCountAll({
      where: { title: { [require('sequelize').Op.like]: `%${keyword}%` } },
      offset: (page - 1) * pageSize, limit: Number(pageSize)
    })
    res.json({ code: 200, message: 'success', data: { list: rows, total: count } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/list', async (req, res) => {
  try {
    const { genre, sort = 'hot', page = 1, pageSize = 10 } = req.query
    const where = {}
    if (genre) where.genres = { [require('sequelize').Op.like]: `%${genre}%` }
    let order = [['sort_id', 'DESC']]
    if (sort === 'rating') order = [['rating', 'DESC']]
    if (sort === 'time') order = [['release_date', 'DESC']]
    const { count, rows } = await Movie.findAndCountAll({ where, order, offset: (page - 1) * pageSize, limit: Number(pageSize) })
    res.json({ code: 200, message: 'success', data: { list: rows, total: count } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/:id', async (req, res) => {
  try {
    const movie = await Movie.findByPk(req.params.id, {
      include: [
        { model: Director, as: 'directors', through: { attributes: [] } },
        { model: Actor, as: 'actors', through: { attributes: ['role_name', 'sort_order'] } },
        { model: MovieImage, as: 'images' },
        { model: Review, as: 'reviews', limit: 10 }
      ]
    })
    if (!movie) return res.status(404).json({ code: 404, message: '电影不存在', data: null })
    res.json({ code: 200, message: 'success', data: movie })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/:id/wish', auth, async (req, res) => {
  try {
    const { action } = req.body
    const userId = req.user.id, movieId = req.params.id
    const existing = await WishList.findOne({ where: { user_id: userId, movie_id: movieId } })
    if (action === 'add' && !existing) {
      await WishList.create({ user_id: userId, movie_id: movieId })
    } else if (action === 'remove' && existing) {
      await existing.destroy()
    }
    res.json({ code: 200, message: '操作成功', data: null })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.get('/:id/reviews', async (req, res) => {
  try {
    const { page = 1, pageSize = 10 } = req.query
    const { count, rows } = await Review.findAndCountAll({
      where: { movie_id: req.params.id },
      order: [['created_at', 'DESC']],
      offset: (page - 1) * pageSize, limit: Number(pageSize)
    })
    res.json({ code: 200, message: 'success', data: { list: rows, total: count } })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

router.post('/:id/reviews', auth, async (req, res) => {
  try {
    const { rating, content } = req.body
    const review = await Review.create({ movie_id: req.params.id, user_id: req.user.id, rating, content })
    res.json({ code: 200, message: '评论成功', data: review })
  } catch (error) { res.status(500).json({ code: 500, message: error.message, data: null }) }
})

module.exports = router
