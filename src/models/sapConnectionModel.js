const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const SapConnection = sequelize.define(
    "SapConnection",
    {
        id: {
            type: DataTypes.INTEGER,
            unique: true,
        },
        connection_code: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        description: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        ashost: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        sysnr: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        client: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        username: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        saprouter: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        default: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        created_by: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "User",
                key: "user_code",
            },
        },
        updated_by: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "User",
                key: "user_code",
            },
        },
    },
    {
        timestamps: true,
        tableName: "sap_connections",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (sapConnection, options) => {
                const data = {
                    action: "Create",
                    model: "SapConnection",
                    model_id: sapConnection.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(sapConnection.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (sapConnection, options) => {
                const data = {
                    action: "Update",
                    model: "SapConnection",
                    model_id: sapConnection.id,
                    old_values: JSON.stringify(
                        sapConnection._previousDataValues
                    ),
                    new_values: JSON.stringify(sapConnection.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (sapConnection, options) => {
                const data = {
                    action: "Delete",
                    model: "SapConnection",
                    model_id: sapConnection.id,
                    old_values: JSON.stringify(sapConnection.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
        },
    }
)

SapConnection.associate = (models) => {}

module.exports = SapConnection
