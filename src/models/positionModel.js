const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const Position = sequelize.define(
    "Position",
    {
        id: {
            type: DataTypes.INTEGER,
            unique: true,
            autoIncrement: true,
        },
        position_code: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        timestamps: true,
        tableName: "positions",
        createdAt: "created_at",
        updatedAt: "updated_at",
    }
)

module.exports = Position
