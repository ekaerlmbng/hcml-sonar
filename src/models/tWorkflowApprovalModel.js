const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const TWorkflowApproval = sequelize.define(
    "TWorkflowApproval",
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
        tableName: "t_workflow_approvals",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (tWorkflowApproval, options) => {
                const data = {
                    action: "Create",
                    model: "TWorkflowApproval",
                    model_id: tWorkflowApproval.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(tWorkflowApproval.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (tWorkflowApproval, options) => {
                const data = {
                    action: "Update",
                    model: "TWorkflowApproval",
                    model_id: tWorkflowApproval.id,
                    old_values: JSON.stringify(
                        tWorkflowApproval._previousDataValues
                    ),
                    new_values: JSON.stringify(tWorkflowApproval.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (tWorkflowApproval, options) => {
                const data = {
                    action: "Delete",
                    model: "TWorkflowApproval",
                    model_id: tWorkflowApproval.id,
                    old_values: JSON.stringify(tWorkflowApproval.toJSON()),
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

TWorkflowApproval.associate = (models) => {
    TWorkflowApproval.belongsTo(models.Task, {
        foreignKey: "task_code",
        as: "tasks",
    })
}

module.exports = TWorkflowApproval
