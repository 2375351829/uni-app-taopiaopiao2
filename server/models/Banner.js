module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Banner', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING(100), defaultValue: null },
    image_url: { type: DataTypes.STRING(500), allowNull: false },
    link_type: { type: DataTypes.TINYINT, defaultValue: 0 },
    link_value: { type: DataTypes.STRING(500), defaultValue: null },
    sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
    status: { type: DataTypes.TINYINT, defaultValue: 1 },
    start_time: { type: DataTypes.DATE, defaultValue: null },
    end_time: { type: DataTypes.DATE, defaultValue: null }
  }, { tableName: 'banners' })
}
