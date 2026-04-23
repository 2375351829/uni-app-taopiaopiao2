import { createRouter, createWebHistory } from 'vue-router'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/',
    component: () => import('@/layout/MainLayout.vue'),
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', name: 'Dashboard', component: () => import('@/views/Dashboard.vue'), meta: { title: '仪表盘', icon: 'Odometer' } },
      { path: 'movies', name: 'Movies', component: () => import('@/views/movie/MovieList.vue'), meta: { title: '电影管理', icon: 'Film', permission: 'movie:view' } },
      { path: 'directors', name: 'Directors', component: () => import('@/views/movie/DirectorList.vue'), meta: { title: '导演管理', icon: 'User', permission: 'movie:view' } },
      { path: 'actors', name: 'Actors', component: () => import('@/views/movie/ActorList.vue'), meta: { title: '演员管理', icon: 'Avatar', permission: 'movie:view' } },
      { path: 'schedules', name: 'Schedules', component: () => import('@/views/movie/ScheduleList.vue'), meta: { title: '排片管理', icon: 'Calendar', permission: 'schedule:view' } },
      { path: 'cinemas', name: 'Cinemas', component: () => import('@/views/cinema/CinemaList.vue'), meta: { title: '影院列表', icon: 'OfficeBuilding', permission: 'cinema:view' } },
      { path: 'halls', name: 'Halls', component: () => import('@/views/cinema/HallList.vue'), meta: { title: '影厅管理', icon: 'Grid', permission: 'cinema:view' } },
      { path: 'orders', name: 'Orders', component: () => import('@/views/order/OrderList.vue'), meta: { title: '订单管理', icon: 'List', permission: 'order:view' } },
      { path: 'users', name: 'Users', component: () => import('@/views/user/UserList.vue'), meta: { title: '用户管理', icon: 'UserFilled', permission: 'user:view' } },
      { path: 'coupons', name: 'Coupons', component: () => import('@/views/marketing/CouponList.vue'), meta: { title: '优惠券管理', icon: 'Ticket', permission: 'marketing:view' } },
      { path: 'banners', name: 'Banners', component: () => import('@/views/marketing/BannerList.vue'), meta: { title: '轮播图管理', icon: 'Picture', permission: 'marketing:view' } },
      { path: 'roles', name: 'Roles', component: () => import('@/views/system/RoleList.vue'), meta: { title: '角色管理', icon: 'Lock', permission: 'system:role' } },
      { path: 'permissions', name: 'Permissions', component: () => import('@/views/system/PermissionList.vue'), meta: { title: '权限管理', icon: 'Key', permission: 'system:role' } },
      { path: 'admins', name: 'Admins', component: () => import('@/views/system/AdminList.vue'), meta: { title: '管理员账号', icon: 'Stamp', permission: 'system:admin' } },
      { path: 'logs', name: 'Logs', component: () => import('@/views/system/LogList.vue'), meta: { title: '操作日志', icon: 'Document', permission: 'system:view' } }
    ]
  }
]

const router = createRouter({
  history: createWebHistory('/admin/'),
  routes
})

router.beforeEach((to, from, next) => {
  NProgress.start()
  document.title = `${to.meta.title || '淘票票管理后台'} - 淘票票管理后台`
  const token = localStorage.getItem('admin_token')
  if (to.path !== '/login' && !token) {
    next('/login')
  } else if (to.path === '/login' && token) {
    next('/dashboard')
  } else {
    next()
  }
})

router.afterEach(() => {
  NProgress.done()
})

export default router
