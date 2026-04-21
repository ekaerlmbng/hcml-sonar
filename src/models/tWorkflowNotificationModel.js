const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const TWorkflowNotification = sequelize.define(
    "TWorkflowNotification",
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
        tableName: "t_workflow_notifications",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (tWorkflowNotification, options) => {
                const data = {
                    action: "Create",
                    model: "TWorkflowNotification",
                    model_id: tWorkflowNotification.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(tWorkflowNotification.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (tWorkflowNotification, options) => {
                const data = {
                    action: "Update",
                    model: "TWorkflowNotification",
                    model_id: tWorkflowNotification.id,
                    old_values: JSON.stringify(
                        tWorkflowNotification._previousDataValues
                    ),
                    new_values: JSON.stringify(tWorkflowNotification.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (tWorkflowNotification, options) => {
                const data = {
                    action: "Delete",
                    model: "TWorkflowNotification",
                    model_id: tWorkflowNotification.id,
                    old_values: JSON.stringify(tWorkflowNotification.toJSON()),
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

module.exports = TWorkflowNotification
