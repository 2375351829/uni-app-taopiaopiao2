module.exports = (sequelize, DataTypes) => {
  const Cinema = sequelize.define('Cinema', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    address: { type: DataTypes.STRING(300), allowNull: false },
    city: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '重庆市' },
    district: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '两江新区' },
    latitude: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
    longitude: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
    phone: { type: DataTypes.STRING(20), defaultValue: null },
    business_hours: { type: DataTypes.STRING(100), defaultValue: null },
    rating: { type: DataTypes.DECIMAL(2, 1), defaultValue: 0.0 },
    services: { type: DataTypes.STRING(500), defaultValue: null },
    status: { type: DataTypes.TINYINT, defaultValue: 1 },
    cover_url: { type: DataTypes.STRING(500), defaultValue: null },
    sort_id: { type: DataTypes.INTEGER, defaultValue: 0 }
  }, { tableName: 'cinemas' })

  Cinema.associate = (db) => {
    Cinema.hasMany(db.Hall, { foreignKey: 'cinema_id', as: 'halls' })
    Cinema.hasMany(db.Schedule, { foreignKey: 'cinema_id', as: 'schedules' })
  }

  return Cinema
}
