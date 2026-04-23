module.exports = (sequelize, DataTypes) => {
  const Movie = sequelize.define('Movie', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING(100), allowNull: false },
    subtitle: { type: DataTypes.STRING(200), defaultValue: null },
    synopsis: { type: DataTypes.TEXT, defaultValue: null },
    duration: { type: DataTypes.INTEGER, defaultValue: null },
    release_date: { type: DataTypes.DATEONLY, defaultValue: null },
    country: { type: DataTypes.STRING(50), defaultValue: null },
    language: { type: DataTypes.STRING(50), defaultValue: null },
    genres: { type: DataTypes.STRING(200), defaultValue: null },
    rating: { type: DataTypes.DECIMAL(2, 1), defaultValue: 0.0 },
    rating_count: { type: DataTypes.INTEGER, defaultValue: 0 },
    box_office: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0.00 },
    status: { type: DataTypes.TINYINT, defaultValue: 1 },
    poster_url: { type: DataTypes.STRING(500), defaultValue: null },
    cover_url: { type: DataTypes.STRING(500), defaultValue: null },
    trailer_url: { type: DataTypes.STRING(500), defaultValue: null },
    sort_id: { type: DataTypes.INTEGER, defaultValue: 0 }
  }, { tableName: 'movies' })

  Movie.associate = (db) => {
    Movie.belongsToMany(db.Director, { through: db.MovieDirector, foreignKey: 'movie_id', as: 'directors' })
    Movie.belongsToMany(db.Actor, { through: db.MovieActor, foreignKey: 'movie_id', as: 'actors' })
    Movie.hasMany(db.MovieImage, { foreignKey: 'movie_id', as: 'images' })
    Movie.hasMany(db.Schedule, { foreignKey: 'movie_id', as: 'schedules' })
    Movie.hasMany(db.Review, { foreignKey: 'movie_id', as: 'reviews' })
    Movie.hasMany(db.WishList, { foreignKey: 'movie_id', as: 'wishes' })
  }

  return Movie
}
