module.exports = (sequelize, DataTypes) => {
  return sequelize.define('MovieActor', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    movie_id: { type: DataTypes.INTEGER, allowNull: false },
    actor_id: { type: DataTypes.INTEGER, allowNull: false },
    role_name: { type: DataTypes.STRING(100), defaultValue: '' },
    sort_order: { type: DataTypes.INTEGER, defaultValue: 0 }
  }, { tableName: 'movie_actors', timestamps: false })
}
