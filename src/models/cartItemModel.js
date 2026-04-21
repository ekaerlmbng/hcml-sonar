const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const CartItem = sequelize.define(
    "CartItem",
    {
        cart_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "carts",
                key: "cart_code",
            },
        },
        material_number: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "eu_materials",
                key: "material_number",
            },
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    },
    {
        timestamps: true,
        tableName: "cart_items",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (cartItem, options) => {
                const data = {
                    action: "Create",
                    model: "CartItem",
                    model_id: cartItem.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(cartItem.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (cartItem, options) => {
                const data = {
                    action: "Update",
                    model: "User",
                    model_id: cartItem.id,
                    old_values: JSON.stringify(cartItem._previousDataValues),
                    new_values: JSON.stringify(cartItem.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (cartItem, options) => {
                const data = {
                    action: "Delete",
                    model: "CartItem",
                    model_id: cartItem.id,
                    old_values: JSON.stringify(cartItem.toJSON()),
                    new_values: JSON.stringify({}),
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

CartItem.associate = (models) => {
    CartItem.belongsTo(models.EuMaterial, {
        foreignKey: "material_number",
        as: "eu_materials",
    })

    CartItem.belongsTo(models.Cart, {
        foreignKey: "cart_code",
        as: "carts",
    })
}

module.exports = CartItem
