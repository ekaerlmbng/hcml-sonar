const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const OrderCargoManifestItem = sequelize.define(
    "OrderCargoManifestItem",
    {
        cargo_manifest_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "OrderCargoManifest",
                key: "cargo_manifest_code",
            },
        },
        company: {
            type: DataTypes.STRING,
            allowNull: true,
            default:"HCML"
        },
        packaging_qty: {
            type: DataTypes.INTEGER,
            allowNull: true,
            default:1
        },
        packaging: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        material_number: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "EuMaterial",
                key: "material_number",
            },
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        sn_pn: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        reference: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        height: {
            type: DataTypes.INTEGER,
            allowNull: true,
            default:1
        },
        length: {
            type: DataTypes.INTEGER,
            allowNull: true,
            default:1
        },
        width: {
            type: DataTypes.INTEGER,
            allowNull: true,
            default:1
        },
        volume: {
            type: DataTypes.INTEGER,
            allowNull: true,
            default:1
        },
        weight: {
            type: DataTypes.INTEGER,
            allowNull: true,
            default:1
        },
        remarks: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        location: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "eu_location",
                key: "eu_location_code",
            },
            onUpdate: "RESTRICT",
            onDelete: "RESTRICT",
        },
        description: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        uom: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        condition: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        sequence: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
    },
    {
        timestamps: true,
        tableName: "order_cargo_manifest_items",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (orderCargoManifestItem, options) => {
                const data = {
                    action: "Create",
                    model: "OrderCargoManifestItem",
                    model_id: orderCargoManifestItem.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(orderCargoManifestItem.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (orderCargoManifestItem, options) => {
                const data = {
                    action: "Update",
                    model: "OrderCargoManifestItem",
                    model_id: orderCargoManifestItem.id,
                    old_values: JSON.stringify(
                        orderCargoManifestItem._previousDataValues
                    ),
                    new_values: JSON.stringify(orderCargoManifestItem.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (orderCargoManifestItem, options) => {
                const data = {
                    action: "Delete",
                    model: "OrderCargoManifestItem",
                    model_id: orderCargoManifestItem.id,
                    old_values: JSON.stringify(orderCargoManifestItem.toJSON()),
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

OrderCargoManifestItem.associate = (models) => {
    OrderCargoManifestItem.belongsTo(models.OrderCargoManifest, {
        foreignKey: "cargo_manifest_code",
        as: "order_cargo_manifest",
    })

    OrderCargoManifestItem.belongsTo(models.EuMaterial, {
        foreignKey: "material_number",
        as: "eu_material",
    })
}

module.exports = OrderCargoManifestItem
