const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const PlantLocation = sequelize.define(
    "PlantLocation",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        plant_location: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        unloading_point: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        plant: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "Plant",
                key: "plant",
            },
        },
        location: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        location_description: {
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
        tableName: "plant_locations",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (plantLocation, options) => {
                const data = {
                    action: "Create",
                    model: "PlantLocationLocation",
                    model_id: plantLocation.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(plantLocation.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (plantLocation, options) => {
                const data = {
                    action: "Update",
                    model: "PlantLocationLocation",
                    model_id: plantLocation.id,
                    old_values: JSON.stringify(
                        plantLocation._previousDataValues
                    ),
                    new_values: JSON.stringify(plantLocation.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (plantLocation, options) => {
                const data = {
                    action: "Delete",
                    model: "PlantLocationLocation",
                    model_id: plantLocation.id,
                    old_values: JSON.stringify(plantLocation.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newPlantLocation, options) => {
                const { plant_location } = newPlantLocation

                const existingPlantLocation =
                    await options.models.PlantLocation.findOne({
                        where: { plant_location: plant_location },
                        transaction: options.transaction,
                    })

                const action = existingPlantLocation ? "Update" : "Create"

                const oldValues = existingPlantLocation
                    ? existingPlantLocation.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (plantLocation, options) => {
                const [newPlantLocation] = plantLocation
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newPlantLocation.toJSON()
                const modelId = newPlantLocation.id

                const data = {
                    action: action,
                    model: "PlantLocation",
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

PlantLocation.associate = (models) => {
    PlantLocation.hasMany(models.EuLocation, {
        foreignKey: "plant_location",
        as: "eu_locations",
    })
}

module.exports = PlantLocation
