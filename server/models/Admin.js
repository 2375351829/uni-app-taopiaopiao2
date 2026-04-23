module.exports = (sequelize, DataTypes) => {
  const Admin = sequelize.define('Admin', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    username: { type: DataTypes.STRING(50), unique: true, allowNull: false },
    password: { type: DataTypes.STRING(255), allowNull: false },
    real_name: { type: DataTypes.STRING(50), defaultValue: '' },
    role_id: { type: DataTypes.INTEGER, defaultValue: null },
    status: { type: DataTypes.TINYINT, defaultValue: 1 }
  }, { tableName: 'admins' })

  Admin.associate = (db) => {
    Admin.belongsTo(db.Role, { foreignKey: 'role_id', as: 'role' })
  }

  return Admin
}
