const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService");

const SapSyncLog = sequelize.define(
    "SapSyncLog",
    {
        sap_sync_task: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: 'SapSyncTask',
                key: 'id'
            },
        },
        type: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        message: {
            type: DataTypes.TEXT,
            allowNull: false,
        }
    },
    {
        timestamps: true,
        tableName: "sap_sync_logs",
        createdAt: "created_at",
        updatedAt: false,
        hooks: {
            afterCreate: async (sapSyncLog, options) => {
                const data = {
                    action: "Create",
                    model: "SapSyncLog",
                    model_id: sapSyncLog.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(sapSyncLog.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (sapSyncLog, options) => {
                const data = {
                    action: "Update",
                    model: "SapSyncLog",
                    model_id: sapSyncLog.id,
                    old_values: JSON.stringify(
                        sapSyncLog._previousDataValues
                    ),
                    new_values: JSON.stringify(sapSyncLog.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (sapSyncLog, options) => {
                const data = {
                    action: "Delete",
                    model: "SapSyncLog",
                    model_id: sapSyncLog.id,
                    old_values: JSON.stringify(sapSyncLog.toJSON()),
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

module.exports = SapSyncLog
