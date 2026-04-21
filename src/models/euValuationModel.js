const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const EuValuation = sequelize.define(
    "EuValuation",
    {
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true,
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

        valuation_area: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "Plant",
                key: "plant",
            },
        },

        valuation_class: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "ValuationClass",
                key: "code",
            },
        },

        valuation_type: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        valuation_category: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        moving_price: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        stock_class: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        tableName: "eu_valuations",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (euValuation, options) => {
                const data = {
                    action: "Create",
                    model: "EuValuation",
                    model_id: euValuation.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(euValuation.toJSON()),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },

            beforeUpdate: async (euValuation, options) => {
                const data = {
                    action: "Update",
                    model: "EuValuation",
                    model_id: euValuation.id,
                    old_values: JSON.stringify(
                        euValuation._previousDataValues
                    ),
                    new_values: JSON.stringify(euValuation.toJSON()),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },

            beforeDestroy: async (euValuation, options) => {
                const data = {
                    action: "Delete",
                    model: "EuValuation",
                    model_id: euValuation.id,
                    old_values: JSON.stringify(euValuation.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },

            beforeUpsert: async (newValuation, options) => {
                const { id } = newValuation

                const existing = await options.models.EuValuation.findOne({
                    where: { id },
                    transaction: options.transaction,
                })

                const action = existing ? "Update" : "Create"
                const oldValues = existing ? existing.toJSON() : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (valuation, options) => {
                const [newValuation] = valuation
                const oldValues = options.oldValues
                const action = options.action

                const data = {
                    action,
                    model: "EuValuation",
                    model_id: newValuation.id,
                    old_values: JSON.stringify(oldValues),
                    new_values: JSON.stringify(newValuation.toJSON()),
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
                    model: "EuValuation",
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

EuValuation.associate = (models) => {
    EuValuation.belongsTo(models.EuMaterial, {
        foreignKey: "material_number",
        as: "eu_materials",
    })

    EuValuation.belongsTo(models.Plant, {
        foreignKey: "valuation_area",
        as: "valuation_area_detail",
    })

    EuValuation.belongsTo(models.ValuationClass, {
        foreignKey: "valuation_class",
        targetKey: "code",
        as: "val_class_detail",
    });
}

module.exports = EuValuation
