module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Review', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.BIGINT, allowNull: false },
    movie_id: { type: DataTypes.INTEGER, allowNull: false },
    content: { type: DataTypes.STRING(500), allowNull: false },
    rating: { type: DataTypes.TINYINT, allowNull: false },
    status: { type: DataTypes.TINYINT, defaultValue: 1 }
  }, { tableName: 'reviews' })
}
