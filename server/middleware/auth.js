const jwt = require('jsonwebtoken')
const { Admin, Role, Permission, RolePermission } = require('../models')

const auth = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) {
    return res.status(401).json({ code: 401, message: '未登录', data: null })
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded
    next()
  } catch (error) {
    return res.status(401).json({ code: 401, message: 'Token无效或已过期', data: null })
  }
}

const adminAuth = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) {
    return res.status(401).json({ code: 401, message: '未登录', data: null })
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.admin = decoded
    next()
  } catch (error) {
    return res.status(401).json({ code: 401, message: 'Token无效或已过期', data: null })
  }
}

const checkPermission = (permissionCode) => {
  return async (req, res, next) => {
    try {
      if (!req.admin) return res.status(401).json({ code: 401, message: '未登录', data: null })
      const admin = await Admin.findByPk(req.admin.id, {
        include: [{ model: Role, as: 'role', include: [{ model: Permission, as: 'permissions' }] }]
      })
      if (!admin || !admin.role) {
        return res.status(403).json({ code: 403, message: '无权限', data: null })
      }
      const codes = admin.role.permissions.map(p => p.permission_code)
      if (!codes.includes(permissionCode) && !codes.includes('all')) {
        return res.status(403).json({ code: 403, message: '无权限', data: null })
      }
      next()
    } catch (error) {
      return res.status(500).json({ code: 500, message: '权限检查失败', data: null })
    }
  }
}

module.exports = { auth, adminAuth, checkPermission }
