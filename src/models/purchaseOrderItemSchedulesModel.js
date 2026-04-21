const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const PurchaseOrderItemSchedule = sequelize.define(
    "PurchaseOrderItemSchedule",
    {
        id: {
            type: DataTypes.INTEGER,
            unique: true,
        },
        po_item_schedule_code: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        po_item_code: {
            allowNull: false,
            type: DataTypes.STRING,
            references: {
                model: "PurchaseOrderItem",
                key: "po_item_code",
            },
        },
        delivery_date: {
            allowNull: false,
            type: DataTypes.DATEONLY
        },
        scheduled_qty: {
            allowNull: false,
            type: DataTypes.INTEGER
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
        tableName: "purchase_order_item_schedules",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            beforeUpsert: async (newPurchaseOrderItemSchedule, options) => {
                const { po_item_schedule_code } = newPurchaseOrderItemSchedule

                const existingPurchaseOrderItemSchedule =
                    await options.models.PurchaseOrderItemSchedule.findOne({
                        where: { po_item_schedule_code: po_item_schedule_code },
                        transaction: options.transaction,
                    })

                const action = existingPurchaseOrderItemSchedule ? "Update" : "Create"

                const oldValues = existingPurchaseOrderItemSchedule
                    ? existingPurchaseOrderItemSchedule.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (purchaseOrderItemSchedule, options) => {
                const [newPurchaseOrderItemSchedule] = purchaseOrderItemSchedule
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newPurchaseOrderItemSchedule.toJSON()
                const modelId = newPurchaseOrderItemSchedule.id

                const data = {
                    action: action,
                    model: "PurchaseOrderItemSchedule",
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

PurchaseOrderItemSchedule.associate = (models) => {
    PurchaseOrderItemSchedule.belongsTo(models.PurchaseOrderItem, {
        foreignKey: "po_item_code",
        as: "purchase_order_item",
    })
}

module.exports = PurchaseOrderItemSchedule