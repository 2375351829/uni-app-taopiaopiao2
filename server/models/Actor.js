module.exports = (sequelize, DataTypes) => {
  const Actor = sequelize.define('Actor', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(50), allowNull: false },
    gender: { type: DataTypes.TINYINT, defaultValue: 0 },
    nationality: { type: DataTypes.STRING(50), defaultValue: null },
    avatar_url: { type: DataTypes.STRING(500), defaultValue: null },
    notable_works: { type: DataTypes.STRING(500), defaultValue: null },
    bio: { type: DataTypes.STRING(500), defaultValue: null },
    sort_id: { type: DataTypes.INTEGER, defaultValue: 0 }
  }, { tableName: 'actors' })

  Actor.associate = (db) => {
    Actor.belongsToMany(db.Movie, { through: db.MovieActor, foreignKey: 'actor_id', as: 'movies' })
  }

  return Actor
}
