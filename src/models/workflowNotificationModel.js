const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const WorkflowNotification = sequelize.define(
    "WorkflowNotification",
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
        mail_template_code: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "MailTemplate",
                key: "mail_template_code",
            },
        },
        notification_template_code: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "NotificationTemplate",
                key: "notification_template_code",
            },
            field: "notification_template_code",
        },
        send_wa: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        key: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        to: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        timestamps: true,
        tableName: "workflow_notifications",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (workflowNotification, options) => {
                const data = {
                    action: "Create",
                    model: "WorkflowNotification",
                    model_id: workflowNotification.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(workflowNotification.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (workflowNotification, options) => {
                const data = {
                    action: "Update",
                    model: "WorkflowNotification",
                    model_id: workflowNotification.id,
                    old_values: JSON.stringify(
                        workflowNotification._previousDataValues
                    ),
                    new_values: JSON.stringify(workflowNotification.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (workflowNotification, options) => {
                const data = {
                    action: "Delete",
                    model: "WorkflowNotification",
                    model_id: workflowNotification.id,
                    old_values: JSON.stringify(workflowNotification.toJSON()),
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

WorkflowNotification.associate = (models) => {
    WorkflowNotification.belongsTo(models.WorkflowStep, {
        foreignKey: "wf_step_code",
        as: "workflow_steps",
    })

    WorkflowNotification.belongsTo(models.MailTemplate, {
        foreignKey: "mail_template_code",
        as: "mail_templates",
    })

    WorkflowNotification.belongsTo(models.NotificationTemplate, {
        foreignKey: "notification_template_code",
        as: "notification_templates",
    })
}

module.exports = WorkflowNotification
