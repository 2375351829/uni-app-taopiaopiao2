module.exports = (sequelize, DataTypes) => {
  const Permission = sequelize.define('Permission', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    parent_id: { type: DataTypes.INTEGER, defaultValue: 0 },
    permission_name: { type: DataTypes.STRING(50), allowNull: false },
    permission_code: { type: DataTypes.STRING(100), unique: true, allowNull: false },
    type: { type: DataTypes.TINYINT, allowNull: false },
    path: { type: DataTypes.STRING(200), defaultValue: null },
    icon: { type: DataTypes.STRING(100), defaultValue: null },
    sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
    status: { type: DataTypes.TINYINT, defaultValue: 1 }
  }, { tableName: 'permissions', timestamps: false })

  Permission.associate = (db) => {
    Permission.belongsToMany(db.Role, { through: db.RolePermission, foreignKey: 'permission_id', as: 'roles' })
  }

  return Permission
}
