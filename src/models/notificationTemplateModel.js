const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const NotificationTemplate = sequelize.define(
    "NotificationTemplate",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        notification_template_code: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        source_type: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        source: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        subject: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        message: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        wa_message: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        target_url: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        created_by: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "User",
                key: "user_code",
            },
        },
        updated_by: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "User",
                key: "user_code",
            },
        },
    },
    {
        timestamps: true,
        tableName: "notification_templates",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (notificationTemplate, options) => {
                const data = {
                    action: "Create",
                    model: "NotificationTemplate",
                    model_id: notificationTemplate.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(notificationTemplate.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (notificationTemplate, options) => {
                const data = {
                    action: "Update",
                    model: "NotificationTemplate",
                    model_id: notificationTemplate.id,
                    old_values: JSON.stringify(
                        notificationTemplate._previousDataValues
                    ),
                    new_values: JSON.stringify(notificationTemplate.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (notificationTemplate, options) => {
                const data = {
                    action: "Delete",
                    model: "NotificationTemplate",
                    model_id: notificationTemplate.id,
                    old_values: JSON.stringify(notificationTemplate.toJSON()),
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

NotificationTemplate.associate = (models) => {
    NotificationTemplate.belongsToMany(models.WorkflowStep, {
        through: models.WorkflowNotification,
        foreignKey: "notification_template_code",
        as: "workflow_steps",
    })

    NotificationTemplate.hasMany(models.WorkflowNotification, {
        foreignKey: "notification_template_code",
        as: "workflow_notifications",
    })
}

module.exports = NotificationTemplate
