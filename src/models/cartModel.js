const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const Cart = sequelize.define(
    "Cart",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        cart_code: {
            type: DataTypes.STRING,
            primaryKey: true,
            unique: true,
            allowNull: false,
        },
        user_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "users",
                key: "user_code",
            },
        },
        status: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        timestamps: true,
        tableName: "carts",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (cart, options) => {
                const data = {
                    action: "Create",
                    model: "Cart",
                    model_id: cart.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(cart.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            }
        },
    }
)

Cart.associate = (models) => {
    Cart.hasMany(models.CartItem, {
        foreignKey: "cart_code",
        as: "cart_items",
    })
}

module.exports = Cart
