const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const OrderOperation = sequelize.define(
    "OrderOperation",
    {
        id: {
            type: DataTypes.INTEGER,
            unique: true,
        },
        order_operation: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        order_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "Order",
                key: "order_code",
            },
        },
        activity_number: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        work_center: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        del_indicator: {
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
        tableName: "order_operations",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (orderOperation, options) => {
                const data = {
                    action: "Create",
                    model: "OrderOperation",
                    model_id: orderOperation.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(orderOperation.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (orderOperation, options) => {
                const data = {
                    action: "Update",
                    model: "OrderOperation",
                    model_id: orderOperation.id,
                    old_values: JSON.stringify(
                        orderOperation._previousDataValues
                    ),
                    new_values: JSON.stringify(orderOperation.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (orderOperation, options) => {
                const data = {
                    action: "Delete",
                    model: "OrderOperation",
                    model_id: orderOperation.id,
                    old_values: JSON.stringify(orderOperation.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newOrderOperation, options) => {
                const { order_operation } = newOrderOperation

                const existingOrderOperation =
                    await options.models.OrderOperation.findOne({
                        where: { order_operation: order_operation },
                        transaction: options.transaction,
                    })

                const action = existingOrderOperation ? "Update" : "Create"

                const oldValues = existingOrderOperation
                    ? existingOrderOperation.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (orderOperation, options) => {
                const [newOrderOperation] = orderOperation
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newOrderOperation.toJSON()
                const modelId = newOrderOperation.id

                const data = {
                    action: action,
                    model: "OrderOperation",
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

OrderOperation.associate = (models) => {}

module.exports = OrderOperation
