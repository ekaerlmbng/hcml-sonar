const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")

const Audit = sequelize.define(
    "Audit",
    {
        user_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "User",
                key: "user_code",
            },
        },
        action: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        model: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        model_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        old_values: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        new_values: {
            type: DataTypes.TEXT,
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
        tableName: "audits",
        createdAt: "created_at",
        updatedAt: "updated_at",
    }
)

module.exports = Audit
