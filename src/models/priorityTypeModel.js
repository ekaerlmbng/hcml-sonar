const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const PriorityType = sequelize.define(
    "PriorityType",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        priority_type: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        priority_type_description: {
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
        tableName: "priority_types",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (priorityType, options) => {
                const data = {
                    action: "Create",
                    model: "PriorityType",
                    model_id: priorityType.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(priorityType.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (priorityType, options) => {
                const data = {
                    action: "Update",
                    model: "PriorityType",
                    model_id: priorityType.id,
                    old_values: JSON.stringify(
                        priorityType._previousDataValues
                    ),
                    new_values: JSON.stringify(priorityType.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (priorityType, options) => {
                const data = {
                    action: "Delete",
                    model: "PriorityType",
                    model_id: priorityType.id,
                    old_values: JSON.stringify(priorityType.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newPriorityType, options) => {
                const { priority_type } = newPriorityType

                const existingPriorityType =
                    await options.models.PriorityType.findOne({
                        where: { priority_type: priority_type },
                        transaction: options.transaction,
                    })

                const action = existingPriorityType ? "Update" : "Create"

                const oldValues = existingPriorityType
                    ? existingPriorityType.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (priorityType, options) => {
                const [newPriorityType] = priorityType
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newPriorityType.toJSON()
                const modelId = newPriorityType.id

                const data = {
                    action: action,
                    model: "PriorityType",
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

module.exports = PriorityType
