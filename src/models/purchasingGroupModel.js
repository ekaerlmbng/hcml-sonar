const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const PurchasingGroup = sequelize.define(
    "PurchasingGroup",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        purchasing_group: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        purchasing_group_description: {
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
        tableName: "purchasing_groups",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (purchasingGroup, options) => {
                const data = {
                    action: "Create",
                    model: "PurchasingGroup",
                    model_id: purchasingGroup.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(purchasingGroup.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (purchasingGroup, options) => {
                const data = {
                    action: "Update",
                    model: "PurchasingGroup",
                    model_id: purchasingGroup.id,
                    old_values: JSON.stringify(
                        purchasingGroup._previousDataValues
                    ),
                    new_values: JSON.stringify(purchasingGroup.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (purchasingGroup, options) => {
                const data = {
                    action: "Delete",
                    model: "PurchasingGroup",
                    model_id: purchasingGroup.id,
                    old_values: JSON.stringify(purchasingGroup.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newPurchasingGroup, options) => {
                const { purchasing_group } = newPurchasingGroup

                const existingPurchasingGroup =
                    await options.models.PurchasingGroup.findOne({
                        where: { purchasing_group: purchasing_group },
                        transaction: options.transaction,
                    })

                const action = existingPurchasingGroup ? "Update" : "Create"

                const oldValues = existingPurchasingGroup
                    ? existingPurchasingGroup.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (purchasingGroup, options) => {
                const [newPurchasingGroup] = purchasingGroup
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newPurchasingGroup.toJSON()
                const modelId = newPurchasingGroup.id

                const data = {
                    action: action,
                    model: "PurchasingGroup",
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

PurchasingGroup.associate = (models) => {
    PurchasingGroup.hasMany(models.EuMaterial, {
        foreignKey: "purchasing_group",
        as: "eu_materials",
    })

    PurchasingGroup.hasOne(models.Departement, {
        foreignKey: "purchasing_group",
        as: "departement",
    })

    PurchasingGroup.hasMany(models.PurchaseOrder, {
        foreignKey: "purchasing_group",
        as: "purchasing_orders",
    })
}

module.exports = PurchasingGroup