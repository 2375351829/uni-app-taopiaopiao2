module.exports = (sequelize, DataTypes) => {
  const Schedule = sequelize.define('Schedule', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    movie_id: { type: DataTypes.INTEGER, allowNull: false },
    cinema_id: { type: DataTypes.INTEGER, allowNull: false },
    hall_id: { type: DataTypes.INTEGER, allowNull: false },
    show_date: { type: DataTypes.DATEONLY, allowNull: false },
    show_time: { type: DataTypes.TIME, allowNull: false },
    end_time: { type: DataTypes.TIME, allowNull: false },
    language_version: { type: DataTypes.STRING(50), defaultValue: null },
    price: { type: DataTypes.DECIMAL(8, 2), allowNull: false },
    vip_price: { type: DataTypes.DECIMAL(8, 2), defaultValue: null },
    sold_count: { type: DataTypes.INTEGER, defaultValue: 0 },
    status: { type: DataTypes.TINYINT, defaultValue: 1 }
  }, { tableName: 'schedules' })

  Schedule.associate = (db) => {
    Schedule.belongsTo(db.Movie, { foreignKey: 'movie_id', as: 'movie' })
    Schedule.belongsTo(db.Cinema, { foreignKey: 'cinema_id', as: 'cinema' })
    Schedule.belongsTo(db.Hall, { foreignKey: 'hall_id', as: 'hall' })
    Schedule.hasMany(db.ScheduleSeat, { foreignKey: 'schedule_id', as: 'seats' })
  }

  return Schedule
}
