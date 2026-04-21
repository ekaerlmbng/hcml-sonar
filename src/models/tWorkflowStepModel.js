const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const TWorkflowStep = sequelize.define(
    "TWorkflowStep",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        t_workflow_number: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "TWorkflow",
                key: "t_workflow_number",
            },
        },
        t_wf_step_code: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        wf_step_code: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        action: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        description: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        next_step: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        status: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        result: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        executed_by: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "User",
                key: "user_code",
            },
        },
        executed_at: {
            type: DataTypes.DATE,
            allowNull: true,
        },
    },
    {
        timestamps: true,
        tableName: "t_workflow_steps",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (tWorkflowStep, options) => {
                const data = {
                    action: "Create",
                    model: "TWorkflowStep",
                    model_id: tWorkflowStep.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(tWorkflowStep.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (tWorkflowStep, options) => {
                const data = {
                    action: "Update",
                    model: "TWorkflowStep",
                    model_id: tWorkflowStep.id,
                    old_values: JSON.stringify(
                        tWorkflowStep._previousDataValues
                    ),
                    new_values: JSON.stringify(tWorkflowStep.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (tWorkflowStep, options) => {
                const data = {
                    action: "Delete",
                    model: "TWorkflowStep",
                    model_id: tWorkflowStep.id,
                    old_values: JSON.stringify(tWorkflowStep.toJSON()),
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

module.exports = TWorkflowStep
