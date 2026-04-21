const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const OrderComponent = sequelize.define(
    "OrderComponent",
    {
        id: {
            type: DataTypes.INTEGER,
            unique: true,
        },
        order_component_code: {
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
        material_number: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "EuMaterial",
                key: "material_number",
            },
        },
        location: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "EuLocation",
                key: "eu_location_code",
            },
            onUpdate: "RESTRICT",
            onDelete: "RESTRICT",
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        reservation_number: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        reservation_item: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        activity_number: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        del_indicator: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        valuation_type: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    },
    {
        timestamps: true,
        tableName: "order_components",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (orderComponent, options) => {
                const data = {
                    action: "Create",
                    model: "OrderComponent",
                    model_id: orderComponent.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(orderComponent.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (orderComponent, options) => {
                const data = {
                    action: "Update",
                    model: "OrderComponent",
                    model_id: orderComponent.id,
                    old_values: JSON.stringify(
                        orderComponent._previousDataValues
                    ),
                    new_values: JSON.stringify(orderComponent.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (orderComponent, options) => {
                const data = {
                    action: "Delete",
                    model: "OrderComponent",
                    model_id: orderComponent.id,
                    old_values: JSON.stringify(orderComponent.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newOrderComponent, options) => {
                const { order_component_code } = newOrderComponent

                const existingOrderComponent =
                    await options.models.OrderComponent.findOne({
                        where: { order_component_code: order_component_code },
                        transaction: options.transaction,
                    })

                const action = existingOrderComponent ? "Update" : "Create"

                const oldValues = existingOrderComponent
                    ? existingOrderComponent.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (orderComponent, options) => {
                const [newOrderComponent] = orderComponent
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newOrderComponent.toJSON()
                const modelId = newOrderComponent.id

                const data = {
                    action: action,
                    model: "OrderComponent",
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

OrderComponent.associate = (models) => {
    OrderComponent.belongsTo(models.EuMaterial, {
        foreignKey: "material_number",
        as: "eu_materials",
    })

    OrderComponent.belongsTo(models.Order, {
        foreignKey: "order_code",
        as: "order",
    })

    OrderComponent.belongsTo(models.EuLocation, {
        foreignKey: "location",
        as: "eu_location",
    })
}

module.exports = OrderComponent
