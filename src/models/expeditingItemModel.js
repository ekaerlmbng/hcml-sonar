const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const ExpeditingItem = sequelize.define(
    "ExpeditingItem",
    {
        expediting_number: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "Expediting",
                key: "expediting_number",
            },
        },
        po_item_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "PurchaseOrderItem",
                key: "po_item_code",
            },
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        packaging_code: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        timestamps: true,
        tableName: "expediting_items",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (expeditingItem, options) => {
                const data = {
                    action: "Create",
                    model: "ExpeditingItem",
                    model_id: expeditingItem.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(expeditingItem.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (expeditingItem, options) => {
                const data = {
                    action: "Update",
                    model: "ExpeditingItem",
                    model_id: expeditingItem.id,
                    old_values: JSON.stringify(
                        expeditingItem._previousDataValues
                    ),
                    new_values: JSON.stringify(expeditingItem.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (expeditingItem, options) => {
                const data = {
                    action: "Delete",
                    model: "ExpeditingItem",
                    model_id: expeditingItem.id,
                    old_values: JSON.stringify(expeditingItem.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            }
        }
    }
)

ExpeditingItem.associate = (models) => {
    ExpeditingItem.belongsTo(models.Expediting, {
        foreignKey: "expediting_number",
        as: "expediting",
    })

    ExpeditingItem.belongsTo(models.ExpeditingPackaging, {
        foreignKey: "packaging_code",
        as: "expediting_packagings",
    })

    ExpeditingItem.belongsTo(models.PurchaseOrderItem, {
        foreignKey: "po_item_code",
        as: "purchase_order_item",
    })
}

module.exports = ExpeditingItem
