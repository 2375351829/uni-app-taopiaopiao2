module.exports = (sequelize, DataTypes) => {
  const UserCoupon = sequelize.define('UserCoupon', {
    id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.BIGINT, allowNull: false },
    coupon_id: { type: DataTypes.INTEGER, allowNull: false },
    status: { type: DataTypes.TINYINT, defaultValue: 0 },
    used_order_id: { type: DataTypes.BIGINT, defaultValue: null },
    used_time: { type: DataTypes.DATE, defaultValue: null },
    expire_time: { type: DataTypes.DATE, allowNull: false },
    received_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  }, { tableName: 'user_coupons', timestamps: false })

  UserCoupon.associate = (db) => {
    UserCoupon.belongsTo(db.Coupon, { foreignKey: 'coupon_id', as: 'coupon' })
  }

  return UserCoupon
}
