const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const Uom = sequelize.define(
    "Uom",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        code: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        description: {
            type: DataTypes.STRING,
            allowNull: true,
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
        tableName: "uoms",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (uom, options) => {
                const data = {
                    action: "Create",
                    model: "Uom",
                    model_id: uom.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(uom.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (uom, options) => {
                const data = {
                    action: "Update",
                    model: "Uom",
                    model_id: uom.id,
                    old_values: JSON.stringify(uom._previousDataValues),
                    new_values: JSON.stringify(uom.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (uom, options) => {
                const data = {
                    action: "Delete",
                    model: "Uom",
                    model_id: uom.id,
                    old_values: JSON.stringify(uom.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newUom, options) => {
                const { code } = newUom

                const existingUom = await options.models.Uom.findOne({
                    where: { code: code },
                    transaction: options.transaction,
                })

                const action = existingUom ? "Update" : "Create"

                const oldValues = existingUom ? existingUom.toJSON() : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (uom, options) => {
                const [newUom] = uom
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newUom.toJSON()
                const modelId = newUom.id

                const data = {
                    action: action,
                    model: "Uom",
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
        },
    }
)

module.exports = Uom
