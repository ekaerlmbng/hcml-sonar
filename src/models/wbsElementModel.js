const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const WbsElement = sequelize.define(
    "WbsElement",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        wbs_element: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        wbs_element_pos: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        wbs_element_desc: {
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
        tableName: "wbs_elements",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (wbsElement, options) => {
                const data = {
                    action: "Create",
                    model: "WbsElement",
                    model_id: wbsElement.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(wbsElement.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (wbsElement, options) => {
                const data = {
                    action: "Update",
                    model: "WbsElement",
                    model_id: wbsElement.id,
                    old_values: JSON.stringify(wbsElement._previousDataValues),
                    new_values: JSON.stringify(wbsElement.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (wbsElement, options) => {
                const data = {
                    action: "Delete",
                    model: "WbsElement",
                    model_id: wbsElement.id,
                    old_values: JSON.stringify(wbsElement.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newWbsElement, options) => {
                const { wbs_element } = newWbsElement

                const existingWbsElement =
                    await options.models.WbsElement.findOne({
                        where: { wbs_element: wbs_element },
                        transaction: options.transaction,
                    })

                const action = existingWbsElement ? "Update" : "Create"

                const oldValues = existingWbsElement
                    ? existingWbsElement.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (wbsElement, options) => {
                const [newWbsElement] = wbsElement
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newWbsElement.toJSON()
                const modelId = newWbsElement.id

                const data = {
                    action: action,
                    model: "WbsElement",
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

module.exports = WbsElement
