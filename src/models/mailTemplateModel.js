const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const MailTemplate = sequelize.define(
    "MailTemplate",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        mail_template_code: {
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
        type: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        template: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        created_by: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        updated_by: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        timestamps: true,
        tableName: "mail_templates",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (mailTemplate, options) => {
                const data = {
                    action: "Create",
                    model: "MailTemplate",
                    model_id: mailTemplate.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(mailTemplate.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (mailTemplate, options) => {
                const data = {
                    action: "Update",
                    model: "MailTemplate",
                    model_id: mailTemplate.id,
                    old_values: JSON.stringify(
                        mailTemplate._previousDataValues
                    ),
                    new_values: JSON.stringify(mailTemplate.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (mailTemplate, options) => {
                const data = {
                    action: "Delete",
                    model: "MailTemplate",
                    model_id: mailTemplate.id,
                    old_values: JSON.stringify(mailTemplate.toJSON()),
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

MailTemplate.associate = (models) => {
    MailTemplate.belongsToMany(models.WorkflowStep, {
        through: models.WorkflowNotification,
        foreignKey: "mail_template_code",
        as: "workflow_steps",
    })

    MailTemplate.hasMany(models.WorkflowNotification, {
        foreignKey: "mail_template_code",
        as: "workflow_notifications",
    })

    MailTemplate.hasMany(models.MailCronjob, {
        foreignKey: "mail_template_code",
        as: "mail_cronjobs",
    })
}

module.exports = MailTemplate
