const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const MaterialGroup = sequelize.define(
    "MaterialGroup",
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
        tableName: "material_groups",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (materialGroup, options) => {
                const data = {
                    action: "Create",
                    model: "MaterialGroup",
                    model_id: materialGroup.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(materialGroup.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (materialGroup, options) => {
                const data = {
                    action: "Update",
                    model: "MaterialGroup",
                    model_id: materialGroup.id,
                    old_values: JSON.stringify(
                        materialGroup._previousDataValues
                    ),
                    new_values: JSON.stringify(materialGroup.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (materialGroup, options) => {
                const data = {
                    action: "Delete",
                    model: "MaterialGroup",
                    model_id: materialGroup.id,
                    old_values: JSON.stringify(materialGroup.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newMaterialGroup, options) => {
                const { code } = newMaterialGroup

                const existingMaterialGroup =
                    await options.models.MaterialGroup.findOne({
                        where: { code: code },
                        transaction: options.transaction,
                    })

                const action = existingMaterialGroup ? "Update" : "Create"

                const oldValues = existingMaterialGroup
                    ? existingMaterialGroup.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (materiaGroup, options) => {
                const [newMaterialGroup] = materiaGroup
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newMaterialGroup.toJSON()
                const modelId = newMaterialGroup.id

                const data = {
                    action: action,
                    model: "MaterialGroup",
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

MaterialGroup.associate = (models) => {
    MaterialGroup.hasMany(models.EuMaterial, {
        foreignKey: "material_group",
        as: "eu_materials",
    })
    MaterialGroup.hasMany(models.ItemNameMaterialGroup, {
        foreignKey: "material_group",
        as: "item_name_material_groups",
    })
}

module.exports = MaterialGroup
