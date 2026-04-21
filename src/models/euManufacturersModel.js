const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const EuManufacturersModel = sequelize.define(
    "EuManufacturers",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        mpn_number: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        material_number: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "EuMaterial",
                key: "material_number",
            },
        },
        manufacture_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "Manufactur",
                key: "manufacture_code",
            },
        },
        manufacture_ref: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        manufacture_part_number: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        spn: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        valid_from: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        valid_to: {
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
        tableName: "eu_manufacturers",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (euManufacturers, options) => {
                const data = {
                    action: "Create",
                    model: "EuManufacturers",
                    model_id: euManufacturers.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(euManufacturers.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (euManufacturers, options) => {
                const data = {
                    action: "Update",
                    model: "EuManufacturers",
                    model_id: euManufacturers.id,
                    old_values: JSON.stringify(
                        euManufacturers._previousDataValues
                    ),
                    new_values: JSON.stringify(euManufacturers.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (euManufacturers, options) => {
                const data = {
                    action: "Delete",
                    model: "EuManufacturers",
                    model_id: euManufacturers.id,
                    old_values: JSON.stringify(euManufacturers.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newEuManufacturers, options) => {
                const { mpn_number } = newEuManufacturers

                const existingEuManufacturers =
                    await options.models.EuManufacturers.findOne({
                        where: { mpn_number: mpn_number },
                        transaction: options.transaction,
                    })

                const action = existingEuManufacturers ? "Update" : "Create"

                const oldValues = existingEuManufacturers
                    ? existingEuManufacturers.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (euManufacturers, options) => {
                const [newEuManufacturers] = euManufacturers
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newEuManufacturers.toJSON()
                const modelId = newEuManufacturers.id

                const data = {
                    action: action,
                    model: "EuManufacturers",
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
                    model: "EuManufacturers",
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

EuManufacturersModel.associate = (models) => {
    EuManufacturersModel.belongsTo(models.EuMaterial, {
        foreignKey: "material_number",
        as: "eu_materials",
    })
    EuManufacturersModel.belongsTo(models.Manufactur, {
        foreignKey: "manufacture_code",
        as: "manufactures",
    })
}


module.exports = EuManufacturersModel
