new Vue({
  el: '#app',
  data: {
    apiBase: 'http://localhost:3000/api',
    isLoggedIn: false,
    adminInfo: {},
    loginForm: { username: '', password: '' },
    loginLoading: false,
    currentPage: 'dashboard',
    allMenuItems: [
      { key: 'dashboard', icon: '📊', label: '仪表盘', permission: null },
      { key: 'movies', icon: '🎬', label: '影视管理', permission: 'movie' },
      { key: 'schedules', icon: '🗓️', label: '排片管理', permission: 'schedule' },
      { key: 'cinemas', icon: '🏢', label: '影院管理', permission: 'cinema' },
      { key: 'orders', icon: '📋', label: '订单管理', permission: 'order' },
      { key: 'users', icon: '👥', label: '用户管理', permission: 'user' },
      { key: 'marketing', icon: '🎟️', label: '营销活动', permission: 'coupon' },
      { key: 'system', icon: '⚙️', label: '系统管理', permission: 'system' }
    ],
    dashboardStats: [
      { label: '今日票房', value: '-' },
      { label: '今日订单', value: '-' },
      { label: '总用户数', value: '-' },
      { label: '总影片数', value: '-' }
    ],
    movies: [], movieSearch: '', showMovieForm: false, editingMovie: {},
    directors: [], actors: [],
    cinemas: [], halls: [], scheduleHalls: [],
    schedules: [], scheduleFilter: { cinemaId: '', movieId: '', date: '' },
    orders: [], orderStatus: -1,
    users: [],
    coupons: [], banners: [],
    roles: [], logs: [], permissions: [], admins: [],
    movieSubTab: 'movies', cinemaSubTab: 'cinemas', systemSubTab: 'roles',
    hallFilterCinemaId: '',
    showGenericForm: false, genericFormType: '', editingGeneric: {},
    showUserRoleForm: false, selectedUser: null, selectedRoleId: null,
    showPermissionTree: false, selectedRole: null, selectedPermissionIds: [],
    showDistributeForm: false, selectedCoupon: null, distributeUserIds: [],
    systemSettings: { siteName: '淘票票电影购票', servicePhone: '400-888-8888', defaultCity: '重庆市', orderTimeout: 15 }
  },
  computed: {
    menuItems() {
      var perms = this.adminInfo.permissions || []
      if (!perms || perms.length === 0) return this.allMenuItems
      return this.allMenuItems.filter(function(item) {
        if (!item.permission) return true
        return perms.some(function(p) { return p.startsWith(item.permission) })
      })
    },
    genericFormTitle() {
      var titles = { director: '导演', actor: '演员', cinema: '影院', hall: '影厅', schedule: '排片', coupon: '优惠券', banner: '轮播图', role: '角色', admin: '管理员' }
      var name = titles[this.genericFormType] || ''
      return (this.editingGeneric.id ? '编辑' : '添加') + name
    }
  },
  watch: {
    currentPage(val) { this.loadPageData(val) }
  },
  mounted() {
    var token = localStorage.getItem('admin_token')
    if (token) {
      this.isLoggedIn = true
      this.adminInfo = JSON.parse(localStorage.getItem('admin_info') || '{}')
      this.loadPageData(this.currentPage)
    }
  },
  methods: {
    async api(url, options) {
      options = options || {}
      var token = localStorage.getItem('admin_token')
      var headers = { 'Content-Type': 'application/json' }
      if (token) headers['Authorization'] = 'Bearer ' + token
      try {
        var res = await fetch(this.apiBase + url, Object.assign({}, options, { headers: headers }))
        var data = await res.json()
        if (data.code === 401) { this.doLogout(); return null }
        return data
      } catch (e) { console.error('API Error:', e); return null }
    },
    async doLogin() {
      this.loginLoading = true
      var res = await this.api('/admin/login', { method: 'POST', body: JSON.stringify(this.loginForm) })
      this.loginLoading = false
      if (res && res.code === 200) {
        localStorage.setItem('admin_token', res.data.token)
        localStorage.setItem('admin_info', JSON.stringify(res.data.admin))
        this.isLoggedIn = true
        this.adminInfo = res.data.admin
        this.loadPageData(this.currentPage)
      } else {
        alert((res && res.message) || '登录失败')
      }
    },
    doLogout() {
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_info')
      this.isLoggedIn = false
    },
    loadPageData(page) {
      if (page === 'dashboard') this.loadDashboard()
      else if (page === 'movies') { this.loadMovies(); this.loadCinemas() }
      else if (page === 'schedules') { this.loadSchedules(); this.loadMovies(); this.loadCinemas() }
      else if (page === 'cinemas') { this.loadCinemas(); this.loadHalls() }
      else if (page === 'orders') this.loadOrders()
      else if (page === 'users') this.loadUsers()
      else if (page === 'marketing') this.loadMarketing()
      else if (page === 'system') { this.loadSystem(); this.loadPermissions() }
    },
    async loadDashboard() {
      var res = await this.api('/admin/dashboard')
      if (res && res.code === 200) {
        this.dashboardStats = [
          { label: '今日票房', value: '¥' + (res.data.todayBoxOffice || 0).toFixed(0) },
          { label: '今日订单', value: res.data.todayOrders || 0 },
          { label: '总用户数', value: res.data.totalUsers || 0 },
          { label: '总影片数', value: res.data.totalMovies || 0 }
        ]
      }
    },
    async loadMovies() {
      var res = await this.api('/admin/movies?keyword=' + this.movieSearch)
      if (res && res.code === 200) this.movies = res.data.list || []
    },
    async loadDirectors() {
      var res = await this.api('/admin/directors')
      if (res && res.code === 200) this.directors = res.data || []
    },
    async loadActors() {
      var res = await this.api('/admin/actors')
      if (res && res.code === 200) this.actors = res.data || []
    },
    async loadCinemas() {
      var res = await this.api('/admin/cinemas')
      if (res && res.code === 200) this.cinemas = res.data.list || []
    },
    async loadHalls() {
      var url = '/admin/halls'
      if (this.hallFilterCinemaId) url += '?cinemaId=' + this.hallFilterCinemaId
      var res = await this.api(url)
      if (res && res.code === 200) this.halls = res.data || []
    },
    async loadHallsForSchedule() {
      if (!this.editingGeneric.cinema_id) { this.scheduleHalls = []; return }
      var res = await this.api('/admin/halls?cinemaId=' + this.editingGeneric.cinema_id)
      if (res && res.code === 200) this.scheduleHalls = res.data || []
    },
    async loadSchedules() {
      var params = []
      if (this.scheduleFilter.cinemaId) params.push('cinemaId=' + this.scheduleFilter.cinemaId)
      if (this.scheduleFilter.movieId) params.push('movieId=' + this.scheduleFilter.movieId)
      if (this.scheduleFilter.date) params.push('date=' + this.scheduleFilter.date)
      var url = '/admin/schedules?' + (params.length ? params.join('&') : 'pageSize=50')
      var res = await this.api(url)
      if (res && res.code === 200) this.schedules = res.data.list || []
    },
    async loadOrders() {
      var status = this.orderStatus >= 0 ? '&status=' + this.orderStatus : ''
      var res = await this.api('/admin/orders?pageSize=50' + status)
      if (res && res.code === 200) this.orders = res.data.list || []
    },
    async loadUsers() {
      var res = await this.api('/admin/users?pageSize=50')
      if (res && res.code === 200) this.users = res.data.list || []
    },
    async loadMarketing() {
      var couponRes = await this.api('/admin/coupons')
      var bannerRes = await this.api('/admin/banners')
      if (couponRes && couponRes.code === 200) this.coupons = couponRes.data || []
      if (bannerRes && bannerRes.code === 200) this.banners = bannerRes.data || []
    },
    async loadSystem() {
      var roleRes = await this.api('/admin/roles')
      var logRes = await this.api('/admin/logs')
      if (roleRes && roleRes.code === 200) this.roles = roleRes.data || []
      if (logRes && logRes.code === 200) this.logs = logRes.data.list || []
    },
    async loadPermissions() {
      var res = await this.api('/admin/permissions')
      if (res && res.code === 200) this.permissions = res.data || []
    },
    async loadAdmins() {
      var res = await this.api('/admin/admins')
      if (res && res.code === 200) this.admins = res.data || []
    },
    openMovieForm(movie) {
      this.editingMovie = movie ? Object.assign({}, movie) : { title: '', rating: '', duration: '', genres: '', status: 1, release_date: '', poster: '', synopsis: '' }
      this.showMovieForm = true
    },
    async saveMovie() {
      var m = this.editingMovie
      var res
      if (m.id) {
        res = await this.api('/admin/movie/' + m.id, { method: 'PUT', body: JSON.stringify(m) })
      } else {
        res = await this.api('/admin/movie/add', { method: 'POST', body: JSON.stringify(m) })
      }
      if (res && res.code === 200) { this.showMovieForm = false; this.loadMovies() }
      else alert((res && res.message) || '保存失败')
    },
    async deleteMovie(id) {
      if (!confirm('确定删除？')) return
      await this.api('/admin/movie/' + id, { method: 'DELETE' })
      this.loadMovies()
    },
    openForm(type, item) {
      this.genericFormType = type
      if (item) {
        this.editingGeneric = Object.assign({}, item)
      } else {
        var defaults = {
          director: { name: '', avatar: '', biography: '' },
          actor: { name: '', avatar: '', biography: '' },
          cinema: { name: '', address: '', phone: '', rating: '', latitude: '', longitude: '', cover: '', business_hours: '', facilities: '' },
          hall: { name: '', cinema_id: '', type: '普通', row_count: 8, col_count: 12, seat_count: 96 },
          schedule: { movie_id: '', cinema_id: '', hall_id: '', show_date: '', show_time: '', end_time: '', language_version: '国语3D', price: '', vip_price: '' },
          coupon: { name: '', type: 1, value: '', min_amount: '', total_count: '', valid_start: '', valid_end: '' },
          banner: { title: '', image: '', sort_order: 0, status: 1, link_type: '', link_value: '' },
          role: { name: '', code: '', description: '' },
          admin: { username: '', password: '', real_name: '', role_id: '' }
        }
        this.editingGeneric = Object.assign({}, defaults[type] || {})
      }
      if (type === 'schedule' && this.editingGeneric.cinema_id) {
        this.loadHallsForSchedule()
      }
      this.showGenericForm = true
    },
    async saveGeneric() {
      var type = this.genericFormType
      var data = this.editingGeneric
      var res
      var urlMap = { director: '/admin/director', actor: '/admin/actor', cinema: '/admin/cinema', hall: '/admin/hall', schedule: '/admin/schedule', coupon: '/admin/coupon', banner: '/admin/banner', role: '/admin/role', admin: '/admin/admin' }
      var baseUrl = urlMap[type]
      if (!baseUrl) return
      if (data.id) {
        res = await this.api(baseUrl + '/' + data.id, { method: 'PUT', body: JSON.stringify(data) })
      } else {
        res = await this.api(baseUrl + '/add', { method: 'POST', body: JSON.stringify(data) })
      }
      if (res && res.code === 200) {
        this.showGenericForm = false
        if (type === 'director') this.loadDirectors()
        else if (type === 'actor') this.loadActors()
        else if (type === 'cinema') this.loadCinemas()
        else if (type === 'hall') this.loadHalls()
        else if (type === 'schedule') this.loadSchedules()
        else if (type === 'coupon') this.loadMarketing()
        else if (type === 'banner') this.loadMarketing()
        else if (type === 'role') this.loadSystem()
        else if (type === 'admin') this.loadAdmins()
      } else {
        alert((res && res.message) || '保存失败')
      }
    },
    async deleteItem(type, id) {
      if (!confirm('确定删除？')) return
      var urlMap = { director: '/admin/director', actor: '/admin/actor', cinema: '/admin/cinema', hall: '/admin/hall', coupon: '/admin/coupon', banner: '/admin/banner', role: '/admin/role', admin: '/admin/admin' }
      var baseUrl = urlMap[type]
      if (!baseUrl) return
      await this.api(baseUrl + '/' + id, { method: 'DELETE' })
      if (type === 'director') this.loadDirectors()
      else if (type === 'actor') this.loadActors()
      else if (type === 'cinema') this.loadCinemas()
      else if (type === 'hall') this.loadHalls()
      else if (type === 'coupon') this.loadMarketing()
      else if (type === 'banner') this.loadMarketing()
      else if (type === 'role') this.loadSystem()
      else if (type === 'admin') this.loadAdmins()
    },
    async deleteSchedule(id) {
      if (!confirm('确定删除此排片？')) return
      await this.api('/admin/schedule/' + id, { method: 'DELETE' })
      this.loadSchedules()
    },
    async refundOrder(id) {
      if (!confirm('确定退款？')) return
      await this.api('/admin/order/' + id + '/refund', { method: 'POST' })
      this.loadOrders()
    },
    openUserRoleForm(user) {
      this.selectedUser = user
      this.selectedRoleId = user.role_id || ''
      this.showUserRoleForm = true
      if (this.roles.length === 0) this.loadSystem()
    },
    async saveUserRole() {
      if (!this.selectedUser) return
      var res = await this.api('/admin/user/' + this.selectedUser.id + '/role', { method: 'PUT', body: JSON.stringify({ role_id: this.selectedRoleId }) })
      if (res && res.code === 200) { this.showUserRoleForm = false; this.loadUsers() }
      else alert((res && res.message) || '保存失败')
    },
    async toggleUserVip(user) {
      var newVip = user.is_vip ? 0 : 1
      var vipExpire = newVip ? new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().slice(0, 10) : null
      var res = await this.api('/admin/user/' + user.id + '/vip', { method: 'PUT', body: JSON.stringify({ is_vip: newVip, vip_expire_time: vipExpire }) })
      if (res && res.code === 200) this.loadUsers()
      else alert((res && res.message) || '操作失败')
    },
    async toggleUserStatus(user) {
      var newStatus = user.status === 1 ? 0 : 1
      var res = await this.api('/admin/user/' + user.id + '/status', { method: 'PUT', body: JSON.stringify({ status: newStatus }) })
      if (res && res.code === 200) this.loadUsers()
      else alert((res && res.message) || '操作失败')
    },
    openPermissionTree(role) {
      this.selectedRole = role
      this.selectedPermissionIds = (role.permissions || []).map(function(p) { return p.id })
      this.showPermissionTree = true
      if (this.permissions.length === 0) this.loadPermissions()
    },
    async saveRolePermissions() {
      if (!this.selectedRole) return
      var res = await this.api('/admin/role/' + this.selectedRole.id + '/permissions', { method: 'PUT', body: JSON.stringify({ permissionIds: this.selectedPermissionIds }) })
      if (res && res.code === 200) { this.showPermissionTree = false; this.loadSystem() }
      else alert((res && res.message) || '保存失败')
    },
    openDistributeForm(coupon) {
      this.selectedCoupon = coupon
      this.distributeUserIds = []
      this.showDistributeForm = true
      if (this.users.length === 0) this.loadUsers()
    },
    async distributeCoupon() {
      if (!this.selectedCoupon || this.distributeUserIds.length === 0) { alert('请选择用户'); return }
      var res = await this.api('/admin/coupon/' + this.selectedCoupon.id + '/distribute', { method: 'POST', body: JSON.stringify({ userIds: this.distributeUserIds }) })
      if (res && res.code === 200) { this.showDistributeForm = false; this.loadMarketing() }
      else alert((res && res.message) || '发放失败')
    },
    saveSettings() {
      localStorage.setItem('system_settings', JSON.stringify(this.systemSettings))
      alert('设置已保存')
    },
    movieStatusText(s) { return { 1: '热映', 2: '即将上映', 3: '下映' }[s] || '未知' },
    orderStatusText(s) { return { 0: '待支付', 1: '已支付', 2: '已使用', 3: '已取消', 4: '已退款' }[s] || '未知' },
    couponTypeText(t) { return { 1: '满减', 2: '折扣', 3: '兑换' }[t] || '未知' },
    formatDate(d) { return d ? new Date(d).toLocaleString('zh-CN') : '-' }
  }
})
