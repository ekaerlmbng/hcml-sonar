const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const EuMaterialImage = sequelize.define(
    "EuMaterialImage",
    {
        material_number: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "EuMaterial",
                key: "material_number",
            },
        },
        image: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
    },
    {
        timestamps: true,
        tableName: "eu_material_images",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (euMaterialImage, options) => {
                const data = {
                    action: "Create",
                    model: "EuMaterialImage",
                    model_id: euMaterialImage.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(euMaterialImage.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (euMaterialImage, options) => {
                const data = {
                    action: "Update",
                    model: "EuMaterialImage",
                    model_id: euMaterialImage.id,
                    old_values: JSON.stringify(
                        euMaterialImage._previousDataValues
                    ),
                    new_values: JSON.stringify(euMaterialImage.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (euMaterialImage, options) => {
                const data = {
                    action: "Delete",
                    model: "EuMaterialImage",
                    model_id: euMaterialImage.id,
                    old_values: JSON.stringify(euMaterialImage.toJSON()),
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

EuMaterialImage.associate = (models) => {
    EuMaterialImage.belongsTo(models.EuMaterial, {
        foreignKey: "material_number",
        as: "eu_materials",
    })
}

module.exports = EuMaterialImage
