const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const ExpeditingPackaging = sequelize.define(
    "ExpeditingPackaging",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        packaging_code: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        description: {
            allowNull: false,
            type: DataTypes.STRING,
        },
        length: {
            allowNull: false,
            type: DataTypes.DOUBLE,
        },
        width: {
            allowNull: false,
            type: DataTypes.DOUBLE,
        },
        height: {
            allowNull: false,
            type: DataTypes.DOUBLE,
        },
        volume: {
            allowNull: false,
            type: DataTypes.FLOAT,
        },
        weight: {
            allowNull: false,
            type: DataTypes.FLOAT,
        },
        material_type: {
            allowNull: false,
            type: DataTypes.STRING,
            references: {
                model: "MaterialType",
                key: "code",
            },
        },
        packaging_photo: {
            allowNull: false,
            type: DataTypes.TEXT,
        },
        msds_photo: {
            allowNull: true,
            type: DataTypes.TEXT,
        },
    },
    {
        timestamps: true,
        tableName: "expediting_packagings",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (expeditingPackaging, options) => {
                const data = {
                    action: "Create",
                    model: "ExpeditingPackaging",
                    model_id: expeditingPackaging.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(expeditingPackaging.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (expeditingPackaging, options) => {
                const data = {
                    action: "Update",
                    model: "ExpeditingPackaging",
                    model_id: expeditingPackaging.id,
                    old_values: JSON.stringify(
                        expeditingPackaging._previousDataValues
                    ),
                    new_values: JSON.stringify(expeditingPackaging.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (expeditingPackaging, options) => {
                const data = {
                    action: "Delete",
                    model: "ExpeditingPackaging",
                    model_id: expeditingPackaging.id,
                    old_values: JSON.stringify(expeditingPackaging.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            }
        }
    }
)

ExpeditingPackaging.associate = (models) => {
    ExpeditingPackaging.hasMany(models.ExpeditingItem, {
        foreignKey: "packaging_code",
        as: "expediting_items",
    })
}

module.exports = ExpeditingPackaging