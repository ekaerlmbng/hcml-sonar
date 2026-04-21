const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const OrderType = sequelize.define(
    "OrderType",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        order_type: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        order_type_description: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        priority_type: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "PriorityType",
                key: "priority_type",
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
        tableName: "order_types",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (orderType, options) => {
                const data = {
                    action: "Create",
                    model: "OrderType",
                    model_id: orderType.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(orderType.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (orderType, options) => {
                const data = {
                    action: "Update",
                    model: "OrderType",
                    model_id: orderType.id,
                    old_values: JSON.stringify(
                        orderType._previousDataValues
                    ),
                    new_values: JSON.stringify(orderType.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (orderType, options) => {
                const data = {
                    action: "Delete",
                    model: "OrderType",
                    model_id: orderType.id,
                    old_values: JSON.stringify(orderType.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newOrderType, options) => {
                const { order_type } = newOrderType

                const existingOrderType =
                    await options.models.OrderType.findOne({
                        where: { order_type: order_type },
                        transaction: options.transaction,
                    })

                const action = existingOrderType ? "Update" : "Create"

                const oldValues = existingOrderType
                    ? existingOrderType.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (orderType, options) => {
                const [newOrderType] = orderType
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newOrderType.toJSON()
                const modelId = newOrderType.id

                const data = {
                    action: action,
                    model: "OrderType",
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

module.exports = OrderType
