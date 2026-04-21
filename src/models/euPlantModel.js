const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const EuPlant = sequelize.define(
    "EuPlant",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        eu_plant_code: {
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
        plant: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "Plant",
                key: "plant",
            },
        },
        safety_stock: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        mrp_type: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        valuation_type: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        profit_center: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "ProfitCenter",
                key: "code",
            },
        },
        pur_group: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "PurchasingGroup",
                key: "purchasing_group",
            },
        },
        reorder_point: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        max_stock: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        forecast_model: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        hitorical_period: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        lot_size: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        mrp_controller: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        planned_delivery: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        gr_time: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
    },
    {
        timestamps: true,
        tableName: "eu_plants",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (euPlant, options) => {
                const data = {
                    action: "Create",
                    model: "EuPlant",
                    model_id: euPlant.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(euPlant.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (euPlant, options) => {
                const data = {
                    action: "Update",
                    model: "EuPlant",
                    model_id: euPlant.id,
                    old_values: JSON.stringify(euPlant._previousDataValues),
                    new_values: JSON.stringify(euPlant.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (euPlant, options) => {
                const data = {
                    action: "Delete",
                    model: "EuPlant",
                    model_id: euPlant.id,
                    old_values: JSON.stringify(euPlant.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newEuPlant, options) => {
                const { eu_plant_code } = newEuPlant

                const existingEuPlant = await options.models.EuPlant.findOne({
                    where: { eu_plant_code: eu_plant_code },
                    transaction: options.transaction,
                })

                const action = existingEuPlant ? "Update" : "Create"

                const oldValues = existingEuPlant
                    ? existingEuPlant.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (euPlant, options) => {
                const [newEuPlant] = euPlant
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newEuPlant.toJSON()
                const modelId = newEuPlant.id

                const data = {
                    action: action,
                    model: "EuPlant",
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
                    model: "EuPlant",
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

EuPlant.associate = (models) => {
    EuPlant.belongsTo(models.EuMaterial, {
        foreignKey: "material_number",
        as: "eu_materials",
    })

    EuPlant.belongsTo(models.Plant, {
        foreignKey: "plant",
        as: "plants",
    })

    EuPlant.belongsTo(models.PurchasingGroup, {
        foreignKey: "pur_group",
        as: "purchasing_group",
    })
}

module.exports = EuPlant
