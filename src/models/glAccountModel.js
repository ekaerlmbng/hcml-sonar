const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const GlAccount = sequelize.define(
    "GlAccount",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        gl_account_number: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        gl_account_description: {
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
        tableName: "gl_accounts",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (glAccount, options) => {
                const data = {
                    action: "Create",
                    model: "GlAccount",
                    model_id: glAccount.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(glAccount.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (glAccount, options) => {
                const data = {
                    action: "Update",
                    model: "GlAccount",
                    model_id: glAccount.id,
                    old_values: JSON.stringify(
                        glAccount._previousDataValues
                    ),
                    new_values: JSON.stringify(glAccount.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (glAccount, options) => {
                const data = {
                    action: "Delete",
                    model: "GlAccount",
                    model_id: glAccount.id,
                    old_values: JSON.stringify(glAccount.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newGlAccount, options) => {
                const { gl_account_number } = newGlAccount

                const existingGlAccount =
                    await options.models.GlAccount.findOne({
                        where: { gl_account_number: gl_account_number },
                        transaction: options.transaction,
                    })

                const action = existingGlAccount ? "Update" : "Create"

                const oldValues = existingGlAccount
                    ? existingGlAccount.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (glAccount, options) => {
                const [newGlAccount] = glAccount
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newGlAccount.toJSON()
                const modelId = newGlAccount.id

                const data = {
                    action: action,
                    model: "GlAccount",
                    model_id: modelId,
                    old_values: JSON.stringify(oldValues),
                    new_values: JSON.stringify(newValues),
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

module.exports = GlAccount
