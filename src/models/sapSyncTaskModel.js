const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const SapSyncTask = sequelize.define(
    "SapSyncTask",
    {
        sap_sync: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "SapSync",
                key: "sap_sync",
            },
        },
        connection_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "SapConnection",
                key: "connection_code",
            },
        },
        key: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        requested_by: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "users",
                key: "user_code",
            },
        },
        requested_at: {
            type: DataTypes.TIME,
            allowNull: false,
            defaultValue: sequelize.literal("CURRENT_TIMESTAMP"),
        },
        executed_at: {
            type: DataTypes.TIME,
            allowNull: true,
        },
        done_at: {
            type: DataTypes.TIME,
            allowNull: true,
        },
        status: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    },
    {
        timestamps:false,
        tableName: "sap_sync_tasks",
        hooks: {
            afterCreate: async (sapSyncTask, options) => {
                const data = {
                    action: "Create",
                    model: "SapSyncTask",
                    model_id: sapSyncTask.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(sapSyncTask.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (sapSyncTask, options) => {
                const data = {
                    action: "Update",
                    model: "SapSyncTask",
                    model_id: sapSyncTask.id,
                    old_values: JSON.stringify(
                        sapSyncTask._previousDataValues
                    ),
                    new_values: JSON.stringify(sapSyncTask.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (sapSyncTask, options) => {
                const data = {
                    action: "Delete",
                    model: "SapSyncTask",
                    model_id: sapSyncTask.id,
                    old_values: JSON.stringify(sapSyncTask.toJSON()),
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

module.exports = SapSyncTask
