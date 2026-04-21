const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const WorkflowQuery = sequelize.define(
    "WorkflowQuery",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        wf_step_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "WorkflowStep",
                key: "wf_step_code",
            },
        },
        query: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        timestamps: true,
        tableName: "workflow_queries",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (workflowQuery, options) => {
                const data = {
                    action: "Create",
                    model: "WorkflowQuery",
                    model_id: workflowQuery.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(workflowQuery.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (workflowQuery, options) => {
                const data = {
                    action: "Update",
                    model: "WorkflowQuery",
                    model_id: workflowQuery.id,
                    old_values: JSON.stringify(
                        workflowQuery._previousDataValues
                    ),
                    new_values: JSON.stringify(workflowQuery.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (workflowQuery, options) => {
                const data = {
                    action: "Delete",
                    model: "WorkflowQuery",
                    model_id: workflowQuery.id,
                    old_values: JSON.stringify(workflowQuery.toJSON()),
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

module.exports = WorkflowQuery
