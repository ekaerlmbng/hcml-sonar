const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")

const ActivityLog = sequelize.define(
    "ActivityLog",
    {
        user_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: 'User',
                key: 'user_code'
            },
        },
        method: {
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
    },
    {
        timestamps: true,
        tableName: "activity_logs",
        createdAt: "created_at",
        updatedAt: "updated_at",
    }
)

module.exports = ActivityLog
