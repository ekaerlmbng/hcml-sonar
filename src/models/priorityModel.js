const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const Priority = sequelize.define(
    "Priority",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        priority_type_priority: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        priority_type: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "PriorityType",
                key: "priority_type",
            },
        },
        priority: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        priority_description: {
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
        tableName: "priorities",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (priority, options) => {
                const data = {
                    action: "Create",
                    model: "Priority",
                    model_id: priority.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(priority.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (priority, options) => {
                const data = {
                    action: "Update",
                    model: "Priority",
                    model_id: priority.id,
                    old_values: JSON.stringify(priority._previousDataValues),
                    new_values: JSON.stringify(priority.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (priority, options) => {
                const data = {
                    action: "Delete",
                    model: "Priority",
                    model_id: priority.id,
                    old_values: JSON.stringify(priority.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newPriority, options) => {
                const { priority_type_priority } = newPriority

                const existingPriority = await options.models.Priority.findOne({
                    where: { priority_type_priority: priority_type_priority },
                    transaction: options.transaction,
                })

                const action = existingPriority ? "Update" : "Create"

                const oldValues = existingPriority
                    ? existingPriority.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (priority, options) => {
                const [newPriority] = priority
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newPriority.toJSON()
                const modelId = newPriority.id

                const data = {
                    action: action,
                    model: "Priority",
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

module.exports = Priority
