const { Sequelize, DataTypes } = require('sequelize')

const sequelize = new Sequelize(
  process.env.DB_NAME || 'movie_ticket_db',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || 'admin123',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: false,
    define: {
      charset: 'utf8mb4',
      collate: 'utf8mb4_unicode_ci',
      timestamps: true,
      underscored: true
    }
  }
)

const db = { sequelize, Sequelize }

db.User = require('./User')(sequelize, DataTypes)
db.Movie = require('./Movie')(sequelize, DataTypes)
db.Director = require('./Director')(sequelize, DataTypes)
db.Actor = require('./Actor')(sequelize, DataTypes)
db.MovieDirector = require('./MovieDirector')(sequelize, DataTypes)
db.MovieActor = require('./MovieActor')(sequelize, DataTypes)
db.MovieImage = require('./MovieImage')(sequelize, DataTypes)
db.Cinema = require('./Cinema')(sequelize, DataTypes)
db.Hall = require('./Hall')(sequelize, DataTypes)
db.Seat = require('./Seat')(sequelize, DataTypes)
db.Schedule = require('./Schedule')(sequelize, DataTypes)
db.ScheduleSeat = require('./ScheduleSeat')(sequelize, DataTypes)
db.Order = require('./Order')(sequelize, DataTypes)
db.OrderItem = require('./OrderItem')(sequelize, DataTypes)
db.Coupon = require('./Coupon')(sequelize, DataTypes)
db.UserCoupon = require('./UserCoupon')(sequelize, DataTypes)
db.Banner = require('./Banner')(sequelize, DataTypes)
db.Review = require('./Review')(sequelize, DataTypes)
db.WishList = require('./WishList')(sequelize, DataTypes)
db.Role = require('./Role')(sequelize, DataTypes)
db.Permission = require('./Permission')(sequelize, DataTypes)
db.RolePermission = require('./RolePermission')(sequelize, DataTypes)
db.UserRole = require('./UserRole')(sequelize, DataTypes)
db.Admin = require('./Admin')(sequelize, DataTypes)
db.OperationLog = require('./OperationLog')(sequelize, DataTypes)

Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    db[modelName].associate(db)
  }
})

module.exports = db
