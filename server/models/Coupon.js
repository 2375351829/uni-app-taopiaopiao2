module.exports = (sequelize, DataTypes) => {
  const Coupon = sequelize.define('Coupon', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    type: { type: DataTypes.TINYINT, allowNull: false },
    value: { type: DataTypes.DECIMAL(8, 2), allowNull: false },
    min_amount: { type: DataTypes.DECIMAL(8, 2), defaultValue: 0.00 },
    valid_start: { type: DataTypes.DATE, allowNull: false },
    valid_end: { type: DataTypes.DATE, allowNull: false },
    total_count: { type: DataTypes.INTEGER, defaultValue: -1 },
    remain_count: { type: DataTypes.INTEGER, defaultValue: -1 },
    status: { type: DataTypes.TINYINT, defaultValue: 1 },
    description: { type: DataTypes.STRING(300), defaultValue: null },
    sort_id: { type: DataTypes.INTEGER, defaultValue: 0 }
  }, { tableName: 'coupons' })

  Coupon.associate = (db) => {
    Coupon.hasMany(db.UserCoupon, { foreignKey: 'coupon_id', as: 'userCoupons' })
  }

  return Coupon
}
