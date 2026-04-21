const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const TWorkflowQuery = sequelize.define(
    "TWorkflowQuery",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        t_wf_step_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "TWorkflowStep",
                key: "t_wf_step_code",
            },
        },
        query: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        timestamps: true,
        tableName: "t_workflow_queries",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (tWorkflowQuery, options) => {
                const data = {
                    action: "Create",
                    model: "TWorkflowQuery",
                    model_id: tWorkflowQuery.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(tWorkflowQuery.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (tWorkflowQuery, options) => {
                const data = {
                    action: "Update",
                    model: "TWorkflowQuery",
                    model_id: tWorkflowQuery.id,
                    old_values: JSON.stringify(
                        tWorkflowQuery._previousDataValues
                    ),
                    new_values: JSON.stringify(tWorkflowQuery.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (tWorkflowQuery, options) => {
                const data = {
                    action: "Delete",
                    model: "TWorkflowQuery",
                    model_id: tWorkflowQuery.id,
                    old_values: JSON.stringify(tWorkflowQuery.toJSON()),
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

module.exports = TWorkflowQuery
