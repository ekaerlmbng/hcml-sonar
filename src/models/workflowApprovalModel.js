const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const WorkflowApproval = sequelize.define(
    "WorkflowApproval",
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
        task_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "Task",
                key: "task_code",
            },
        },
        key: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        to: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        approve: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        send_back: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        reject: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    },
    {
        timestamps: true,
        tableName: "workflow_approvals",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (workflowApproval, options) => {
                const data = {
                    action: "Create",
                    model: "WorkflowApproval",
                    model_id: workflowApproval.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(workflowApproval.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (workflowApproval, options) => {
                const data = {
                    action: "Update",
                    model: "WorkflowApproval",
                    model_id: workflowApproval.id,
                    old_values: JSON.stringify(
                        workflowApproval._previousDataValues
                    ),
                    new_values: JSON.stringify(workflowApproval.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (workflowApproval, options) => {
                const data = {
                    action: "Delete",
                    model: "WorkflowApproval",
                    model_id: workflowApproval.id,
                    old_values: JSON.stringify(workflowApproval.toJSON()),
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

WorkflowApproval.associate = (models) => {
    WorkflowApproval.belongsTo(models.WorkflowStep, {
        foreignKey: "wf_step_code",
        as: "workflow_steps",
    })

    WorkflowApproval.belongsTo(models.Task, {
        foreignKey: "task_code",
        as: "tasks",
    })
}

module.exports = WorkflowApproval
