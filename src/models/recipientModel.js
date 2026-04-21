const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const Recipient = sequelize.define(
    "Recipient",
    {
        user_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "User",
                key: "user_code",
            },
        },
        area: {
            type: DataTypes.STRING,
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
        tableName: "recipients",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (recipients, options) => {
                const data = {
                    action: "Create",
                    model: "Recipient",
                    model_id: recipients.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(recipients.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (recipients, options) => {
                const data = {
                    action: "Update",
                    model: "Recipient",
                    model_id: recipients.id,
                    old_values: JSON.stringify(
                        recipients._previousDataValues
                    ),
                    new_values: JSON.stringify(recipients.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (recipients, options) => {
                const data = {
                    action: "Delete",
                    model: "Recipient",
                    model_id: recipients.id,
                    old_values: JSON.stringify(recipients.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
        }
    }
)

module.exports = Recipient
