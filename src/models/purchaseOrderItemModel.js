const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const PurchaseOrderItem = sequelize.define(
    "PurchaseOrderItem",
    {
        id: {
            type: DataTypes.INTEGER,
            unique: true,
        },
        po_item_code: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        po_number: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "PurchaseOrder",
                key: "po_number",
            },
        },
        item_number: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        material_number: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        short_text: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        outline_aggrement: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        order_quantity: {
            type: DataTypes.DECIMAL(13, 3),
            allowNull: false,
        },
        order_unit: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        delivery_date: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        storage_location: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        net_order_value: {
            type: DataTypes.DECIMAL(23, 4),
            allowNull: false,
        },
        still_to_be_delivered_qty: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        still_to_be_delivered_price: {
            type: DataTypes.DECIMAL(23, 4),
            allowNull: false,
        },
        pr_number: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    },
    {
        timestamps: true,
        tableName: "purchase_order_items",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (PurchaseOrderItem, options) => {
                const data = {
                    action: "Create",
                    model: "PurchaseOrderItem",
                    model_id: PurchaseOrderItem.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(PurchaseOrderItem.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (PurchaseOrderItem, options) => {
                const data = {
                    action: "Update",
                    model: "PurchaseOrderItem",
                    model_id: PurchaseOrderItem.id,
                    old_values: JSON.stringify(
                        PurchaseOrderItem._previousDataValues
                    ),
                    new_values: JSON.stringify(PurchaseOrderItem.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (PurchaseOrderItem, options) => {
                const data = {
                    action: "Delete",
                    model: "PurchaseOrderItem",
                    model_id: PurchaseOrderItem.id,
                    old_values: JSON.stringify(PurchaseOrderItem.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newPurchaseOrderItem, options) => {
                const { po_number } = newPurchaseOrderItem

                const existingPurchaseOrderItem =
                    await options.models.PurchaseOrderItem.findOne({
                        where: { po_number: po_number },
                        transaction: options.transaction,
                    })

                const action = existingPurchaseOrderItem ? "Update" : "Create"

                const oldValues = existingPurchaseOrderItem
                    ? existingPurchaseOrderItem.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (PurchaseOrderItem, options) => {
                const [newPurchaseOrderItem] = PurchaseOrderItem
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newPurchaseOrderItem.toJSON()
                const modelId = newPurchaseOrderItem.id

                const data = {
                    action: action,
                    model: "PurchaseOrderItem",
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

PurchaseOrderItem.associate = (models) => {
    PurchaseOrderItem.belongsTo(models.PurchaseOrder, {
        foreignKey: "po_number",
        as: "purchase_order",
    })

    PurchaseOrderItem.hasMany(models.PurchaseOrderItemSchedule, {
        foreignKey: "po_item_code",
        as: "purchase_order_item_schedules",
    })

    PurchaseOrderItem.belongsTo(models.EuMaterial, {
        foreignKey: "material_number",
        as: "eu_material",
    })

    PurchaseOrderItem.hasOne(models.ExpeditingItem, {
        foreignKey: "po_item_code",
        as: "expediting_item",
    })
}

module.exports = PurchaseOrderItem
