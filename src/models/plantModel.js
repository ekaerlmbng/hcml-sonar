const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const Plant = sequelize.define(
    "Plant",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        plant: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        plant_description: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        city: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        address: {
            type: DataTypes.TEXT,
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
        tableName: "plants",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (plant, options) => {
                const data = {
                    action: "Create",
                    model: "Plant",
                    model_id: plant.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(plant.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (plant, options) => {
                const data = {
                    action: "Update",
                    model: "Plant",
                    model_id: plant.id,
                    old_values: JSON.stringify(plant._previousDataValues),
                    new_values: JSON.stringify(plant.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (plant, options) => {
                const data = {
                    action: "Delete",
                    model: "Plant",
                    model_id: plant.id,
                    old_values: JSON.stringify(plant.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newPlant, options) => {
                const { plant } = newPlant

                const existingPlant = await options.models.Plant.findOne({
                    where: { plant: plant },
                    transaction: options.transaction,
                })

                const action = existingPlant ? "Update" : "Create"

                const oldValues = existingPlant ? existingPlant.toJSON() : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (plant, options) => {
                const [newPlant] = plant
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newPlant.toJSON()
                const modelId = newPlant.id

                const data = {
                    action: action,
                    model: "Plant",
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

Plant.associate = (models) => {
    Plant.belongsTo(models.EuPlant, {
        foreignKey: "plant",
        as: "plants",
    })
    Plant.hasMany(models.CatEmcrItemPlant, {
        as: "cat_plants",
        foreignKey: "plant",
        sourceKey: "plant",
    });
}

module.exports = Plant
