module.exports = (sequelize, DataTypes) => {
  return sequelize.define('MovieDirector', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    movie_id: { type: DataTypes.INTEGER, allowNull: false },
    director_id: { type: DataTypes.INTEGER, allowNull: false }
  }, { tableName: 'movie_directors', timestamps: false })
}
