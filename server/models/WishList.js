module.exports = (sequelize, DataTypes) => {
  return sequelize.define('WishList', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.BIGINT, allowNull: false },
    movie_id: { type: DataTypes.INTEGER, allowNull: false }
  }, { tableName: 'wishlists', timestamps: false })
}
