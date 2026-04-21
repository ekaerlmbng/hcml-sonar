const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const OrderCargoManifest = sequelize.define(
    "OrderCargoManifest",
    {
        id: {
            type: DataTypes.INTEGER,
            unique: true,
        },
        cargo_manifest_code: {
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
        cargo_manifest: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        attention: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        from: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        to: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        departure_date: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },
        via: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        name_of_carrier: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        etd: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },
        eta: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },
        reference: {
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
        tableName: "order_cargo_manifests",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (orderCargoManifest, options) => {
                const data = {
                    action: "Create",
                    model: "OrderCargoManifest",
                    model_id: orderCargoManifest.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(orderCargoManifest.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (orderCargoManifest, options) => {
                const data = {
                    action: "Update",
                    model: "OrderCargoManifest",
                    model_id: orderCargoManifest.id,
                    old_values: JSON.stringify(
                        orderCargoManifest._previousDataValues
                    ),
                    new_values: JSON.stringify(orderCargoManifest.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (orderCargoManifest, options) => {
                const data = {
                    action: "Delete",
                    model: "OrderCargoManifest",
                    model_id: orderCargoManifest.id,
                    old_values: JSON.stringify(orderCargoManifest.toJSON()),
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

OrderCargoManifest.associate = (models) => {
    OrderCargoManifest.hasMany(models.OrderCargoManifestItem, {
        foreignKey: "cargo_manifest_code",
        as: "order_cargo_manifest_items",
    })
}

module.exports = OrderCargoManifest
