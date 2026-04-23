module.exports = (sequelize, DataTypes) => {
  return sequelize.define('RolePermission', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    role_id: { type: DataTypes.INTEGER, allowNull: false },
    permission_id: { type: DataTypes.INTEGER, allowNull: false }
  }, { tableName: 'role_permissions', timestamps: false })
}
