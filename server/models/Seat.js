module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Seat', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    hall_id: { type: DataTypes.INTEGER, allowNull: false },
    row_num: { type: DataTypes.INTEGER, allowNull: false },
    col_num: { type: DataTypes.INTEGER, allowNull: false },
    seat_type: { type: DataTypes.TINYINT, defaultValue: 1 },
    status: { type: DataTypes.TINYINT, defaultValue: 1 }
  }, { tableName: 'seats', timestamps: false })
}
