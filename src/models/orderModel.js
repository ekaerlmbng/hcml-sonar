const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const Order = sequelize.define(
    "Order",
    {
        id: {
            type: DataTypes.INTEGER,
            unique: true,
        },
        order_code: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        order_number: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        reference_order: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        order_type: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "OrderType",
                key: "order_type",
            },
        },
        priority: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        func_loc: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "FuncLocation",
                key: "func_loc",
            },
        },
        equipment: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "Equipment",
                key: "equipment",
            },
        },
        plngrp_plant: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        main_work_center: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "MainWorkCenter",
                key: "main_work_center",
            },
        },
        pm_activity_type: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "ActivityType",
                key: "activity_type",
            },
        },
        basic_start_date: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },
        basic_finish_date: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },
        item_category: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        recipient: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        phone_number: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        shipment_date: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },
        shipment_destination: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        bin_loc: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        ordered_for: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "User",
                key: "user_code",
            },
        },
        status: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        unloading_point: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        approval_level: {
            type: DataTypes.STRING,
            allowNull: true,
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
        tableName: "orders",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (order, options) => {
                const data = {
                    action: "Create",
                    model: "Order",
                    model_id: order.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(order.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (order, options) => {
                const data = {
                    action: "Update",
                    model: "Order",
                    model_id: order.id,
                    old_values: JSON.stringify(order._previousDataValues),
                    new_values: JSON.stringify(order.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (order, options) => {
                const data = {
                    action: "Delete",
                    model: "Order",
                    model_id: order.id,
                    old_values: JSON.stringify(order.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newOrder, options) => {
                const { order_code } = newOrder

                const existingOrder = await options.models.Order.findOne({
                    where: { order_code: order_code },
                    transaction: options.transaction,
                })

                const action = existingOrder ? "Update" : "Create"

                const oldValues = existingOrder ? existingOrder.toJSON() : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (order, options) => {
                const [newOrder] = order
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newOrder.toJSON()
                const modelId = newOrder.id

                const data = {
                    action: action,
                    model: "Order",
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

Order.associate = (models) => {
    Order.hasMany(models.OrderOperation, {
        foreignKey: "order_code",
        as: "order_operations",
    })

    Order.hasMany(models.OrderSettlementRule, {
        foreignKey: "order_code",
        as: "order_settlement_rules",
    })

    Order.hasMany(models.OrderComponent, {
        foreignKey: "order_code",
        as: "order_components",
    })

    Order.hasOne(models.OrderCargoManifest, {
        foreignKey: "order_code",
        as: "order_cargo_manifest",
    })

    Order.belongsTo(models.User, {
        foreignKey: "created_by",
        as: "created_by_user",
    })

    Order.belongsTo(models.User, {
        foreignKey: "ordered_for",
        as: "ordered_for_user",
    })

    Order.belongsTo(models.OrderType, {
        foreignKey: "order_type",
        as: "order_type_model",
    })

    Order.belongsTo(models.FuncLocation, {
        foreignKey: "func_loc",
        as: "func_loc_model",
    })

    Order.belongsTo(models.Equipment, {
        foreignKey: "equipment",
        as: "equipment_model",
    })

    Order.belongsTo(models.MainWorkCenter, {
        foreignKey: "main_work_center",
        as: "main_work_center_model",
    })
}

module.exports = Order
