const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const PurchaseOrder = sequelize.define(
    "PurchaseOrder",
    {
        id: {
            type: DataTypes.INTEGER,
            unique: true,
        },
        po_number: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        vendor_number: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        po_date: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        incoterms: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        purchasing_group: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "PurchasingGroup",
                key: "purchasing_group",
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
        tableName: "purchase_orders",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (purchaseOrder, options) => {
                const data = {
                    action: "Create",
                    model: "PurchaseOrder",
                    model_id: purchaseOrder.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(purchaseOrder.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (purchaseOrder, options) => {
                const data = {
                    action: "Update",
                    model: "PurchaseOrder",
                    model_id: purchaseOrder.id,
                    old_values: JSON.stringify(
                        purchaseOrder._previousDataValues
                    ),
                    new_values: JSON.stringify(purchaseOrder.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (purchaseOrder, options) => {
                const data = {
                    action: "Delete",
                    model: "PurchaseOrder",
                    model_id: purchaseOrder.id,
                    old_values: JSON.stringify(purchaseOrder.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newPurchaseOrder, options) => {
                const { po_number } = newPurchaseOrder

                const existingPurchaseOrder =
                    await options.models.PurchaseOrder.findOne({
                        where: { po_number: po_number },
                        transaction: options.transaction,
                    })

                const action = existingPurchaseOrder ? "Update" : "Create"

                const oldValues = existingPurchaseOrder
                    ? existingPurchaseOrder.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (purchaseOrder, options) => {
                const [newPurchaseOrder] = purchaseOrder
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newPurchaseOrder.toJSON()
                const modelId = newPurchaseOrder.id

                const data = {
                    action: action,
                    model: "PurchaseOrder",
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

PurchaseOrder.associate = (models) => {
    PurchaseOrder.hasMany(models.PurchaseOrderItem, {
        foreignKey: "po_number",
        as: "purchase_order_items",
    })

    PurchaseOrder.hasMany(models.ExpeditingRecipient, {
        foreignKey: "po_number",
        as: "expediting_recipients",
    })

    PurchaseOrder.belongsTo(models.PurchasingGroup, {
        foreignKey: "purchasing_group",
        as: "purchasing_groups",
    })
}

module.exports = PurchaseOrder