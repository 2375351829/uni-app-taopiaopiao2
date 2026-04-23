module.exports = (sequelize, DataTypes) => {
  return sequelize.define('OrderItem', {
    id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    order_id: { type: DataTypes.BIGINT, allowNull: false },
    schedule_seat_id: { type: DataTypes.BIGINT, allowNull: false },
    seat_row: { type: DataTypes.INTEGER, allowNull: false },
    seat_col: { type: DataTypes.INTEGER, allowNull: false },
    seat_type: { type: DataTypes.TINYINT, defaultValue: 1 },
    price: { type: DataTypes.DECIMAL(8, 2), allowNull: false }
  }, { tableName: 'order_items', timestamps: false })
}
