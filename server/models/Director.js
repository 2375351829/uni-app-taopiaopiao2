module.exports = (sequelize, DataTypes) => {
  const Director = sequelize.define('Director', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(50), allowNull: false },
    nationality: { type: DataTypes.STRING(50), defaultValue: null },
    avatar_url: { type: DataTypes.STRING(500), defaultValue: null },
    notable_works: { type: DataTypes.STRING(500), defaultValue: null },
    bio: { type: DataTypes.STRING(500), defaultValue: null },
    sort_id: { type: DataTypes.INTEGER, defaultValue: 0 }
  }, { tableName: 'directors' })

  Director.associate = (db) => {
    Director.belongsToMany(db.Movie, { through: db.MovieDirector, foreignKey: 'director_id', as: 'movies' })
  }

  return Director
}
