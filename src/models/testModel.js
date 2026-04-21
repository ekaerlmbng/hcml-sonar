const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Test = sequelize.define('Test', {
    column1: {
        type: DataTypes.NUMBER,
        allowNull: false,
    },
    column2: {
        type: DataTypes.NUMBER,
        allowNull: true,
        unique: true,
    },
    column3: {
        type: DataTypes.JSON,
        allowNull: false
    }
}, {
    timestamps: true,
    tableName: 'testing',
    createdAt: "created_at",
    updatedAt: "updated_at",
});

module.exports = Test;
