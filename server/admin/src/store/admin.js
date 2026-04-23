import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAdminStore = defineStore('admin', () => {
  const token = ref(localStorage.getItem('admin_token') || '')
  const adminInfo = ref(JSON.parse(localStorage.getItem('admin_info') || 'null'))
  const permissions = ref(JSON.parse(localStorage.getItem('admin_permissions') || '[]'))

  const setLogin = (data) => {
    token.value = data.token
    adminInfo.value = data.admin
    permissions.value = data.permissions || []
    localStorage.setItem('admin_token', data.token)
    localStorage.setItem('admin_info', JSON.stringify(data.admin))
    localStorage.setItem('admin_permissions', JSON.stringify(permissions.value))
  }

  const logout = () => {
    token.value = ''
    adminInfo.value = null
    permissions.value = []
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_info')
    localStorage.removeItem('admin_permissions')
  }

  const hasPermission = (code) => {
    if (!permissions.value.length) return true
    return permissions.value.includes(code) || permissions.value.includes('all')
  }

  return { token, adminInfo, permissions, setLogin, logout, hasPermission }
})
