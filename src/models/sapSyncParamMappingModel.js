const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const SapSyncParamMapping = sequelize.define(
    "SapSyncParamMapping",
    {
        sap_sync_param: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "SapSyncParam",
                key: "sap_sync_param",
            },
        },
        data_type: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        source_column: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        sap_column: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        timestamps: true,
        tableName: "sap_sync_param_mappings",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (sapSyncParamMapping, options) => {
                const data = {
                    action: "Create",
                    model: "SapSyncParamMapping",
                    model_id: sapSyncParamMapping.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(sapSyncParamMapping.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (sapSyncParamMapping, options) => {
                const data = {
                    action: "Update",
                    model: "SapSyncParamMapping",
                    model_id: sapSyncParamMapping.id,
                    old_values: JSON.stringify(
                        sapSyncParamMapping._previousDataValues
                    ),
                    new_values: JSON.stringify(sapSyncParamMapping.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (sapSyncParamMapping, options) => {
                const data = {
                    action: "Delete",
                    model: "SapSyncParamMapping",
                    model_id: sapSyncParamMapping.id,
                    old_values: JSON.stringify(sapSyncParamMapping.toJSON()),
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

SapSyncParamMapping.associate = (models) => {}

module.exports = SapSyncParamMapping
