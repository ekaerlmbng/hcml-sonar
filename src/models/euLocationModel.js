const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const EuLocation = sequelize.define(
    "EuLocation",
    {
        id: {
            type: DataTypes.INTEGER,
            unique: true,
            autoIncrement: true,
        },
        eu_location_code: {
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
        plant_location: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "PlantLocation",
                key: "plant_location",
            },
        },
        soh: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        soh_sap: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
        },
        soh_pending: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
        },
        storage_bin: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    },
    {
        timestamps: true,
        tableName: "eu_locations",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (euLocation, options) => {
                const data = {
                    action: "Create",
                    model: "EuLocation",
                    model_id: euLocation.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(euLocation.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (euLocation, options) => {
                const data = {
                    action: "Update",
                    model: "EuLocation",
                    model_id: euLocation.id,
                    old_values: JSON.stringify(euLocation._previousDataValues),
                    new_values: JSON.stringify(euLocation.toJSON()),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newEuLocation, options) => {
                const { eu_location_code } = newEuLocation

                const existingEuLocation =
                    await options.models.EuLocation.findOne({
                        where: { eu_location_code: eu_location_code },
                        transaction: options.transaction,
                    })

                const action = existingEuLocation ? "Update" : "Create"

                const oldValues = existingEuLocation
                    ? existingEuLocation.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },
            afterUpsert: async (euLocaiton, options) => {
                const [newEuLocation] = euLocaiton
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newEuLocation.toJSON()
                const modelId = newEuLocation.id

                const data = {
                    action: action,
                    model: "EuLocation",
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
                    model: "EuLocation",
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

EuLocation.associate = (models) => {
    EuLocation.belongsTo(models.EuMaterial, {
        foreignKey: "material_number",
        as: "eu_materials",
    })

    EuLocation.belongsTo(models.PlantLocation, {
        foreignKey: "plant_location",
        as: "plant_locations",
    })
}

module.exports = EuLocation
