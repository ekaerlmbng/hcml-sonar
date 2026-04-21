const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const ActivityType = sequelize.define(
    "ActivityType",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        activity_type: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        activity_type_description: {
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
        tableName: "activity_types",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (activityType, options) => {
                const data = {
                    action: "Create",
                    model: "ActivityType",
                    model_id: activityType.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(activityType.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (activityType, options) => {
                const data = {
                    action: "Update",
                    model: "ActivityType",
                    model_id: activityType.id,
                    old_values: JSON.stringify(
                        activityType._previousDataValues
                    ),
                    new_values: JSON.stringify(activityType.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (activityType, options) => {
                const data = {
                    action: "Delete",
                    model: "ActivityType",
                    model_id: activityType.id,
                    old_values: JSON.stringify(activityType.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newActivityType, options) => {
                const { activity_type } = newActivityType

                const existingActivityType =
                    await options.models.ActivityType.findOne({
                        where: { activity_type: activity_type },
                        transaction: options.transaction,
                    })

                const action = existingActivityType ? "Update" : "Create"

                const oldValues = existingActivityType
                    ? existingActivityType.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (activityType, options) => {
                const [newActivityType] = activityType
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newActivityType.toJSON()
                const modelId = newActivityType.id

                const data = {
                    action: action,
                    model: "ActivityType",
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

module.exports = ActivityType
