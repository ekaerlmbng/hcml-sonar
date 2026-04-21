const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const Faq = sequelize.define(
    "Faq",
    {
        question: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        answer: {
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
        tableName: "faqs",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (faq, options) => {
                const data = {
                    action: "Create",
                    model: "Faq",
                    model_id: faq.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(faq.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (faq, options) => {
                const data = {
                    action: "Update",
                    model: "Faq",
                    model_id: faq.id,
                    old_values: JSON.stringify(options.faq.toJSON()),
                    new_values: JSON.stringify(faq.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (faq, options) => {
                const data = {
                    action: "Delete",
                    model: "Faq",
                    model_id: faq.id,
                    old_values: JSON.stringify(faq.toJSON()),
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

module.exports = Faq
