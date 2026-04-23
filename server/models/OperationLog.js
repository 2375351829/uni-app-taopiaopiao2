module.exports = (sequelize, DataTypes) => {
  return sequelize.define('OperationLog', {
    id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.BIGINT, allowNull: false },
    user_name: { type: DataTypes.STRING(50), defaultValue: null },
    module: { type: DataTypes.STRING(50), allowNull: false },
    action: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.STRING(500), defaultValue: null },
    ip: { type: DataTypes.STRING(50), defaultValue: null }
  }, { tableName: 'activity_logs' })
}
