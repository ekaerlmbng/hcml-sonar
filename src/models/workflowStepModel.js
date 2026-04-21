const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const WorkflowStep = sequelize.define(
    "WorkflowStep",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        wf_step_code: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        wfc_code: {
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
        top: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        left: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
    },
    {
        timestamps: true,
        tableName: "workflow_steps",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (workflowStep, options) => {
                const data = {
                    action: "Create",
                    model: "WorkflowStep",
                    model_id: workflowStep.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(workflowStep.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (workflowStep, options) => {
                const data = {
                    action: "Update",
                    model: "WorkflowStep",
                    model_id: workflowStep.id,
                    old_values: JSON.stringify(
                        workflowStep._previousDataValues
                    ),
                    new_values: JSON.stringify(workflowStep.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (workflowStep, options) => {
                const data = {
                    action: "Delete",
                    model: "WorkflowStep",
                    model_id: workflowStep.id,
                    old_values: JSON.stringify(workflowStep.toJSON()),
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

WorkflowStep.associate = (models) => {
    WorkflowStep.belongsTo(models.WorkflowCondition, {
        foreignKey: "wfc_code",
        as: "workflow_conditions",
    })

    WorkflowStep.belongsToMany(models.Script, {
        through: models.WorkflowScript,
        foreignKey: "wf_step_code",
        as: "scripts",
    })

    WorkflowStep.hasMany(models.WorkflowScript, {
        foreignKey: "wf_step_code",
        as: "workflow_scripts",
    })

    WorkflowStep.hasMany(models.WorkflowQuery, {
        foreignKey: "wf_step_code",
        as: "workflow_queries",
    })

    WorkflowStep.belongsToMany(models.TableObject, {
        through: models.WorkflowUpdateValue,
        foreignKey: "wf_step_code",
        as: "table_objects",
    })

    WorkflowStep.hasMany(models.WorkflowUpdateValue, {
        foreignKey: "wf_step_code",
        as: "workflow_update_values",
    })

    WorkflowStep.belongsToMany(models.Task, {
        through: models.WorkflowApproval,
        foreignKey: "wf_step_code",
        as: "tasks",
    })

    WorkflowStep.hasMany(models.WorkflowApproval, {
        foreignKey: "wf_step_code",
        as: "workflow_approvals",
    })

    WorkflowStep.belongsToMany(models.MailTemplate, {
        through: models.WorkflowNotification,
        foreignKey: "wf_step_code",
        as: "mail_templates",
    })

    WorkflowStep.belongsToMany(models.NotificationTemplate, {
        through: models.WorkflowNotification,
        foreignKey: "wf_step_code",
        as: "notification_templates",
    })

    WorkflowStep.hasMany(models.WorkflowNotification, {
        foreignKey: "wf_step_code",
        as: "workflow_notifications",
    })
}

module.exports = WorkflowStep
