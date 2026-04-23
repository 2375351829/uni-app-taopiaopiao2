import request from '@/utils/request'

export const login = (data) => request.post('/admin/login', data)
export const getDashboard = () => request.get('/admin/dashboard')

export const getMovies = (params) => request.get('/admin/movies', { params })
export const addMovie = (data) => request.post('/admin/movie/add', data)
export const updateMovie = (id, data) => request.put(`/admin/movie/${id}`, data)
export const deleteMovie = (id) => request.delete(`/admin/movie/${id}`)

export const getDirectors = () => request.get('/admin/directors')
export const addDirector = (data) => request.post('/admin/director/add', data)
export const updateDirector = (id, data) => request.put(`/admin/director/${id}`, data)
export const deleteDirector = (id) => request.delete(`/admin/director/${id}`)

export const getActors = () => request.get('/admin/actors')
export const addActor = (data) => request.post('/admin/actor/add', data)
export const updateActor = (id, data) => request.put(`/admin/actor/${id}`, data)
export const deleteActor = (id) => request.delete(`/admin/actor/${id}`)

export const getCinemas = (params) => request.get('/admin/cinemas', { params })
export const addCinema = (data) => request.post('/admin/cinema/add', data)
export const updateCinema = (id, data) => request.put(`/admin/cinema/${id}`, data)
export const deleteCinema = (id) => request.delete(`/admin/cinema/${id}`)

export const getHalls = (params) => request.get('/admin/halls', { params })
export const addHall = (data) => request.post('/admin/hall/add', data)
export const updateHall = (id, data) => request.put(`/admin/hall/${id}`, data)
export const deleteHall = (id) => request.delete(`/admin/hall/${id}`)

export const getSchedules = (params) => request.get('/admin/schedules', { params })
export const addSchedule = (data) => request.post('/admin/schedule/add', data)
export const batchAddSchedule = (data) => request.post('/admin/schedule/batch', data)
export const deleteSchedule = (id) => request.delete(`/admin/schedule/${id}`)

export const getOrders = (params) => request.get('/admin/orders', { params })
export const refundOrder = (id) => request.post(`/admin/order/${id}/refund`)

export const getUsers = (params) => request.get('/admin/users', { params })
export const updateUserRole = (id, data) => request.put(`/admin/user/${id}/role`, data)
export const updateUserVip = (id, data) => request.put(`/admin/user/${id}/vip`, data)
export const updateUserStatus = (id, data) => request.put(`/admin/user/${id}/status`, data)
export const updateUser = (id, data) => request.put(`/admin/user/${id}`, data)
export const resetUserPassword = (id, data) => request.put(`/admin/user/${id}/password`, data)

export const getCoupons = () => request.get('/admin/coupons')
export const addCoupon = (data) => request.post('/admin/coupon/add', data)
export const updateCoupon = (id, data) => request.put(`/admin/coupon/${id}`, data)
export const deleteCoupon = (id) => request.delete(`/admin/coupon/${id}`)
export const distributeCoupon = (id, data) => request.post(`/admin/coupon/${id}/distribute`, data)

export const getBanners = () => request.get('/admin/banners')
export const addBanner = (data) => request.post('/admin/banner/add', data)
export const updateBanner = (id, data) => request.put(`/admin/banner/${id}`, data)
export const deleteBanner = (id) => request.delete(`/admin/banner/${id}`)

export const getRoles = () => request.get('/admin/roles')
export const addRole = (data) => request.post('/admin/role/add', data)
export const updateRole = (id, data) => request.put(`/admin/role/${id}`, data)
export const updateRolePermissions = (id, data) => request.put(`/admin/role/${id}/permissions`, data)
export const deleteRole = (id) => request.delete(`/admin/role/${id}`)

export const getPermissions = () => request.get('/admin/permissions')

export const getAdmins = () => request.get('/admin/admins')
export const addAdmin = (data) => request.post('/admin/admin/add', data)
export const updateAdmin = (id, data) => request.put(`/admin/admin/${id}`, data)
export const deleteAdmin = (id) => request.delete(`/admin/admin/${id}`)

export const getLogs = (params) => request.get('/admin/logs', { params })
