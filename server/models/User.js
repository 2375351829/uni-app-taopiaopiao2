module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    phone: { type: DataTypes.STRING(20), unique: true, allowNull: false },
    password: { type: DataTypes.STRING(255), allowNull: false },
    nickname: { type: DataTypes.STRING(50), defaultValue: null },
    avatar: { type: DataTypes.STRING(500), defaultValue: null },
    gender: { type: DataTypes.TINYINT, defaultValue: 0 },
    birthday: { type: DataTypes.DATEONLY, defaultValue: null },
    status: { type: DataTypes.TINYINT, defaultValue: 1 },
    is_vip: { type: DataTypes.TINYINT, defaultValue: 0 },
    vip_expire_time: { type: DataTypes.DATE, defaultValue: null },
    last_login_time: { type: DataTypes.DATE, defaultValue: null },
    last_login_ip: { type: DataTypes.STRING(50), defaultValue: null }
  }, { tableName: 'users' })

  User.associate = (db) => {
    User.belongsToMany(db.Role, { through: db.UserRole, foreignKey: 'user_id', as: 'roles' })
    User.hasMany(db.Order, { foreignKey: 'user_id', as: 'orders' })
    User.hasMany(db.Review, { foreignKey: 'user_id', as: 'reviews' })
    User.hasMany(db.WishList, { foreignKey: 'user_id', as: 'wishes' })
    User.hasMany(db.UserCoupon, { foreignKey: 'user_id', as: 'coupons' })
  }

  return User
}
