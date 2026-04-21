const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")

const TransactionLog = sequelize.define(
    "TransactionLog",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false,
        },
        log_code: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        log_type: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        log_key: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        message: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        note: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        result: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        url: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        ip_address: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        user_agent: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        data: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        executed_by: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: 'User',
                key: 'user_code'
            },
        },
    },
    {
        timestamps: true,
        tableName: "transaction_logs",
        createdAt: "created_at",
        updatedAt: "updated_at",
    }
)

TransactionLog.associate = (models) => {
    TransactionLog.belongsTo(models.User, {
        foreignKey: "executed_by",
        as: "users",
    })

    TransactionLog.belongsTo(models.Emcr, {
        foreignKey: "log_key",
        targetKey:"mcr_code",
        as: "emcrs",
    })
}

module.exports = TransactionLog
