const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const EuColloquialModel = sequelize.define(
    "EuColloquial",
    {
        material_number: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "EuMaterial",
                key: "material_number",
            },
        },
        colloquial: {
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
        tableName: "eu_colloquials",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (euColloquial, options) => {
                const data = {
                    action: "Create",
                    model: "EuColloquial",
                    model_id: euColloquial.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(euColloquial.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (euColloquial, options) => {
                const data = {
                    action: "Update",
                    model: "EuColloquial",
                    model_id: euColloquial.id,
                    old_values: JSON.stringify(
                        euColloquial._previousDataValues
                    ),
                    new_values: JSON.stringify(euColloquial.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (euColloquial, options) => {
                const data = {
                    action: "Delete",
                    model: "EuColloquial",
                    model_id: euColloquial.id,
                    old_values: JSON.stringify(euColloquial.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newEuColloquial, options) => {
                const { material_number, colloquial} = newEuColloquial
                const existingEuColloquial =
                    await options.models.EuColloquial.findOne({
                        where: { material_number: material_number, colloquial:colloquial },
                        transaction: options.transaction,
                    })

                const action = existingEuColloquial ? "Update" : "Create"

                const oldValues = existingEuColloquial
                    ? existingEuColloquial.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterBulkCreate: async (records, options) => {
                const auditPayload = records.map(record => ({
                    action: "Create",
                    model: "EuColloquial",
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
        }
    }
)

EuColloquialModel.associate = (models) => {
    EuColloquialModel.belongsTo(models.EuMaterial, {
        foreignKey: "material_number",
        as: "eu_materials",
    })
}

module.exports = EuColloquialModel
