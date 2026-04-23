module.exports = (sequelize, DataTypes) => {
  const Order = sequelize.define('Order', {
    id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    order_no: { type: DataTypes.STRING(32), unique: true, allowNull: false },
    user_id: { type: DataTypes.BIGINT, allowNull: false },
    schedule_id: { type: DataTypes.INTEGER, allowNull: false },
    movie_id: { type: DataTypes.INTEGER, allowNull: false },
    cinema_id: { type: DataTypes.INTEGER, allowNull: false },
    hall_id: { type: DataTypes.INTEGER, allowNull: false },
    show_date: { type: DataTypes.DATEONLY, allowNull: false },
    show_time: { type: DataTypes.TIME, allowNull: false },
    total_amount: { type: DataTypes.DECIMAL(8, 2), allowNull: false },
    discount_amount: { type: DataTypes.DECIMAL(8, 2), defaultValue: 0.00 },
    pay_amount: { type: DataTypes.DECIMAL(8, 2), allowNull: false },
    coupon_id: { type: DataTypes.BIGINT, defaultValue: null },
    ticket_count: { type: DataTypes.INTEGER, allowNull: false },
    status: { type: DataTypes.TINYINT, allowNull: false, defaultValue: 0 },
    pay_time: { type: DataTypes.DATE, defaultValue: null },
    cancel_time: { type: DataTypes.DATE, defaultValue: null },
    phone: { type: DataTypes.STRING(20), defaultValue: null },
    ticket_code: { type: DataTypes.STRING(20), defaultValue: null }
  }, { tableName: 'orders' })

  Order.associate = (db) => {
    Order.belongsTo(db.User, { foreignKey: 'user_id', as: 'user' })
    Order.belongsTo(db.Schedule, { foreignKey: 'schedule_id', as: 'schedule' })
    Order.hasMany(db.OrderItem, { foreignKey: 'order_id', as: 'items' })
  }

  return Order
}
