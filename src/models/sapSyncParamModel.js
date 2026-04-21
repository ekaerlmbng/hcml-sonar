const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const SapSyncParam = sequelize.define(
    "SapSyncParam",
    {
        id: {
            type: DataTypes.INTEGER,
            unique: true,
        },
        sap_sync_param: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        sap_sync: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "SapSync",
                key: "sap_sync",
            },
        },
        param_type: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        data_type: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        source_type: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        source: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        source_key: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        sap_ref: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        sap_key: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    },
    {
        timestamps: true,
        tableName: "sap_sync_params",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (sapSyncParam, options) => {
                const data = {
                    action: "Create",
                    model: "SapSyncParam",
                    model_id: sapSyncParam.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(sapSyncParam.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (sapSyncParam, options) => {
                const data = {
                    action: "Update",
                    model: "SapSyncParam",
                    model_id: sapSyncParam.id,
                    old_values: JSON.stringify(
                        sapSyncParam._previousDataValues
                    ),
                    new_values: JSON.stringify(sapSyncParam.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (sapSyncParam, options) => {
                const data = {
                    action: "Delete",
                    model: "SapSyncParam",
                    model_id: sapSyncParam.id,
                    old_values: JSON.stringify(sapSyncParam.toJSON()),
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

SapSyncParam.associate = (models) => {
    SapSyncParam.hasMany(models.SapSyncParamMapping, {
        foreignKey: "sap_sync_param",
        as: "sap_sync_param_mappings",
    })
}

module.exports = SapSyncParam
