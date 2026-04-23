module.exports = (sequelize, DataTypes) => {
  return sequelize.define('ScheduleSeat', {
    id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    schedule_id: { type: DataTypes.INTEGER, allowNull: false },
    seat_id: { type: DataTypes.INTEGER, allowNull: false },
    status: { type: DataTypes.TINYINT, allowNull: false, defaultValue: 0 },
    lock_expire: { type: DataTypes.DATE, defaultValue: null },
    order_id: { type: DataTypes.BIGINT, defaultValue: null }
  }, { tableName: 'schedule_seats', timestamps: false })
}
