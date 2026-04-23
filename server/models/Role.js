module.exports = (sequelize, DataTypes) => {
  const Role = sequelize.define('Role', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    role_name: { type: DataTypes.STRING(50), unique: true, allowNull: false },
    role_code: { type: DataTypes.STRING(50), unique: true, allowNull: false },
    description: { type: DataTypes.STRING(200), defaultValue: null },
    status: { type: DataTypes.TINYINT, defaultValue: 1 }
  }, { tableName: 'roles' })

  Role.associate = (db) => {
    Role.belongsToMany(db.Permission, { through: db.RolePermission, foreignKey: 'role_id', as: 'permissions' })
    Role.belongsToMany(db.User, { through: db.UserRole, foreignKey: 'role_id', as: 'users' })
  }

  return Role
}
