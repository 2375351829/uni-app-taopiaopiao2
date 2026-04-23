module.exports = (sequelize, DataTypes) => {
  const Hall = sequelize.define('Hall', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    cinema_id: { type: DataTypes.INTEGER, allowNull: false },
    name: { type: DataTypes.STRING(50), allowNull: false },
    hall_type: { type: DataTypes.STRING(30), allowNull: false },
    total_rows: { type: DataTypes.INTEGER, allowNull: false },
    total_cols: { type: DataTypes.INTEGER, allowNull: false },
    total_seats: { type: DataTypes.INTEGER, allowNull: false },
    status: { type: DataTypes.TINYINT, defaultValue: 1 }
  }, { tableName: 'halls' })

  Hall.associate = (db) => {
    Hall.belongsTo(db.Cinema, { foreignKey: 'cinema_id', as: 'cinema' })
    Hall.hasMany(db.Seat, { foreignKey: 'hall_id', as: 'seats' })
    Hall.hasMany(db.Schedule, { foreignKey: 'hall_id', as: 'schedules' })
  }

  return Hall
}
