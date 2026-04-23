module.exports = (sequelize, DataTypes) => {
  return sequelize.define('MovieImage', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    movie_id: { type: DataTypes.INTEGER, allowNull: false },
    image_url: { type: DataTypes.STRING(500), allowNull: false },
    type: { type: DataTypes.TINYINT, allowNull: false },
    sort_order: { type: DataTypes.INTEGER, defaultValue: 0 }
  }, { tableName: 'movie_images', timestamps: false })
}
