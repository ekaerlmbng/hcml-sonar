const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const OrderTypeActivityType = sequelize.define(
    "OrderTypeActivityType",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        order_type_activity_type: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        order_type: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "OrderType",
                key: "order_type",
            },
        },
        activity_type: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "ActivityType",
                key: "activity_type",
            },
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
        tableName: "order_type_activity_types",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (orderTypeActivityType, options) => {
                const data = {
                    action: "Create",
                    model: "OrderTypeActivityType",
                    model_id: orderTypeActivityType.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(orderTypeActivityType.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (orderTypeActivityType, options) => {
                const data = {
                    action: "Update",
                    model: "OrderTypeActivityType",
                    model_id: orderTypeActivityType.id,
                    old_values: JSON.stringify(
                        orderTypeActivityType._previousDataValues
                    ),
                    new_values: JSON.stringify(orderTypeActivityType.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (orderTypeActivityType, options) => {
                const data = {
                    action: "Delete",
                    model: "OrderTypeActivityType",
                    model_id: orderTypeActivityType.id,
                    old_values: JSON.stringify(orderTypeActivityType.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newOrderTypeActivityType, options) => {
                const { order_type_activity_type } = newOrderTypeActivityType

                const existingOrderTypeActivityType =
                    await options.models.OrderTypeActivityType.findOne({
                        where: { order_type_activity_type: order_type_activity_type },
                        transaction: options.transaction,
                    })

                const action = existingOrderTypeActivityType ? "Update" : "Create"

                const oldValues = existingOrderTypeActivityType
                    ? existingOrderTypeActivityType.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (orderTypeActivityType, options) => {
                const [newOrderTypeActivityType] = orderTypeActivityType
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newOrderTypeActivityType.toJSON()
                const modelId = newOrderTypeActivityType.id

                const data = {
                    action: action,
                    model: "OrderTypeActivityType",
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

module.exports = OrderTypeActivityType
