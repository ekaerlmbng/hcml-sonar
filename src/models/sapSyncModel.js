const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const SapSync = sequelize.define(
    "SapSync",
    {
        id: {
            type: DataTypes.INTEGER,
            unique: true,
        },
        sap_sync: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        sap_sync_name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        function_type: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        function: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        last_sync_by: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "User",
                key: "user_code",
            },
        },
        last_sync_at: {
            type: DataTypes.TIME,
            allowNull: false,
            defaultValue: sequelize.literal("CURRENT_TIMESTAMP"),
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
        tableName: "sap_syncs",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (sapSync, options) => {
                const data = {
                    action: "Create",
                    model: "SapSync",
                    model_id: sapSync.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(sapSync.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (sapSync, options) => {
                const data = {
                    action: "Update",
                    model: "SapSync",
                    model_id: sapSync.id,
                    old_values: JSON.stringify(sapSync._previousDataValues),
                    new_values: JSON.stringify(sapSync.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (sapSync, options) => {
                const data = {
                    action: "Delete",
                    model: "SapSync",
                    model_id: sapSync.id,
                    old_values: JSON.stringify(sapSync.toJSON()),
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

SapSync.associate = (models) => {
    SapSync.hasMany(models.SapSyncParam, {
        foreignKey: "sap_sync",
        as: "sap_sync_params",
    })
}

module.exports = SapSync
