const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const EuMaterial = sequelize.define(
    "EuMaterial",
    {
        id: {
            type: DataTypes.INTEGER,
            unique: true,
        },
        material_number: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        material_type: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "MaterialType",
                key: "code",
            },
        },
        material_group: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "MaterialGroup",
                key: "code",
            },
        },
        purchasing_group: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "PurchasingGroup",
                key: "purchasing_group",
            },
        },
        uom: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "Uom",
                key: "code",
            },
        },
        uom_sap: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        short_description: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        long_description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        source_type: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        condition: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        category: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        purchase_order: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        vendor: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        manufacture: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        part_number: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        delivery_order: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        cargo_manifest: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        date: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        inc: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "ItemName",
                key: "inc",
            },
        },
        item_type: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        old_material_number: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        critical_consideration: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        safety_consideration: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        batch_management: {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: false,
        },
        industry_sector: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        po_vertical: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        equipment: {
            type: DataTypes.JSONB,
            allowNull: true,
        },
        currency: {
            type: DataTypes.STRING(10),
            allowNull: true,
        },
        estimated_price: {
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
        tableName: "eu_materials",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (euMaterial, options) => {
                const data = {
                    action: "Create",
                    model: "EuMaterial",
                    model_id: euMaterial.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(euMaterial.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (euMaterial, options) => {
                const data = {
                    action: "Update",
                    model: "EuMaterial",
                    model_id: euMaterial.id,
                    old_values: JSON.stringify(euMaterial._previousDataValues),
                    new_values: JSON.stringify(euMaterial.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (euMaterial, options) => {
                const data = {
                    action: "Delete",
                    model: "EuMaterial",
                    model_id: euMaterial.id,
                    old_values: JSON.stringify(euMaterial.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newEuMaterial, options) => {
                const { material_number } = newEuMaterial

                const existingEuMaterial =
                    await options.models.EuMaterial.findOne({
                        where: { material_number: material_number },
                        transaction: options.transaction,
                    })

                const action = existingEuMaterial ? "Update" : "Create"

                const oldValues = existingEuMaterial
                    ? existingEuMaterial.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (euMaterial, options) => {
                const [newEuMaterial] = euMaterial
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newEuMaterial.toJSON()
                const modelId = newEuMaterial.id

                const data = {
                    action: action,
                    model: "EuMaterial",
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
            afterBulkCreate: async (records, options) => {
                const auditPayload = records.map(record => ({
                    action: "CreateUpdate",
                    model: "EuMaterial",
                    model_id: record.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(record.toJSON()),
                }))

                await auditService.createAuditBulk(
                    options.req,
                    auditPayload,
                    options.models,
                    { transaction: options.transaction }
                )
            }
        },
    }
)

EuMaterial.associate = (models) => {
    EuMaterial.hasMany(models.EuMaterialImage, {
        foreignKey: "material_number",
        as: "eu_material_images",
    })

    EuMaterial.hasMany(models.EuPlant, {
        foreignKey: "material_number",
        as: "eu_plants",
    })

    EuMaterial.hasMany(models.EuLocation, {
        foreignKey: "material_number",
        as: "eu_locations",
    })

    EuMaterial.hasMany(models.EuColloquial, {
        foreignKey: "material_number",
        as: "eu_colloquials",
    })

    EuMaterial.hasMany(models.EuManufacturers, {
        foreignKey: "material_number",
        as: "eu_manufacturers",
    })

    EuMaterial.hasMany(models.EuAttachment, {
        foreignKey: "material_number",
        as: "eu_attachments",
    })

    EuMaterial.hasMany(models.EuCharacteristicValue, {
        foreignKey: "material_number",
        as: "eu_char_values",
    })

    EuMaterial.hasMany(models.EuKeyword, {
        foreignKey: "material_number",
        as: "eu_keywords",
    })

    EuMaterial.hasMany(models.EuValuation, {
        foreignKey: "material_number",
        as: "eu_valuations",
    })

    EuMaterial.hasMany(models.EuMcr, {
        foreignKey: "material_number",
        as: "eu_mcrs",
    })

    EuMaterial.hasMany(models.CartItem, {
        foreignKey: "material_number",
        as: "cart_items",
    })

    EuMaterial.belongsTo(models.MaterialGroup, {
        foreignKey: "material_group",
        as: "material_groups",
    })

    EuMaterial.belongsTo(models.MaterialType, {
        foreignKey: "material_type",
        as: "material_types",
    })

    EuMaterial.belongsTo(models.Uom, {
        foreignKey: "uom",
        as: "uoms",
    })

    EuMaterial.belongsTo(models.PurchasingGroup, {
        foreignKey: "purchasing_group",
        as: "purchasing_groups",
    })

    EuMaterial.hasOne(models.PurchaseOrderItem, {
        foreignKey: "material_number",
        as: "purchase_order_item",
    })

    EuMaterial.belongsTo(models.ItemName, {
        foreignKey: "inc",
        as: "item_name_detail",
    })
}

module.exports = EuMaterial