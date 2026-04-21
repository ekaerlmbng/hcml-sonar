const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const MaterialType = sequelize.define(
    "MaterialType",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        code: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        description: {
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
        tableName: "material_types",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (materialType, options) => {
                const data = {
                    action: "Create",
                    model: "MaterialType",
                    model_id: materialType.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(materialType.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (materialType, options) => {
                const data = {
                    action: "Update",
                    model: "MaterialType",
                    model_id: materialType.id,
                    old_values: JSON.stringify(
                        materialType._previousDataValues
                    ),
                    new_values: JSON.stringify(materialType.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (materialType, options) => {
                const data = {
                    action: "Delete",
                    model: "MaterialType",
                    model_id: materialType.id,
                    old_values: JSON.stringify(materialType.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newMaterialType, options) => {
                const { code } = newMaterialType

                const existingMaterialType =
                    await options.models.MaterialType.findOne({
                        where: { code: code },
                        transaction: options.transaction,
                    })

                const action = existingMaterialType ? "Update" : "Create"

                const oldValues = existingMaterialType
                    ? existingMaterialType.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (materialType, options) => {
                const [newMaterialType] = materialType
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newMaterialType.toJSON()
                const modelId = newMaterialType.id

                const data = {
                    action: action,
                    model: "MaterialType",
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
        },
    }
)

MaterialType.associate = (models) => {
    MaterialType.hasMany(models.ExpeditingPackaging, {
        foreignKey: "material_type",
        as: "expediting_packagings",
    })
    MaterialType.hasMany(models.ItemNameMaterialType, {
        foreignKey: "material_type",
        as: "item_name_material_types",
    })
    MaterialType.hasMany(models.EuMaterial, {
        foreignKey: "material_type",
        as: "eu_materials",
    })
}

module.exports = MaterialType
