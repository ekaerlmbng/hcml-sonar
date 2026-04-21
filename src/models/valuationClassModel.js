const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const ValuationClass = sequelize.define(
    "ValuationClass",
    {
        id: {
            type: DataTypes.BIGINT,
            autoIncrement: true,
            allowNull: false,
        },

        code: {
            type: DataTypes.STRING,
            primaryKey: true,
            allowNull: false,
            unique: true,
        },

        description: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        created_by: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        updated_by: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        tableName: "valuation_classes",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (valuationClass, options) => {
                const data = {
                    action: "Create",
                    model: "ValuationClass",
                    model_id: valuationClass.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(valuationClass.toJSON()),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },

            beforeUpdate: async (valuationClass, options) => {
                const data = {
                    action: "Update",
                    model: "ValuationClass",
                    model_id: valuationClass.id,
                    old_values: JSON.stringify(
                        valuationClass._previousDataValues
                    ),
                    new_values: JSON.stringify(valuationClass.toJSON()),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },

            beforeDestroy: async (valuationClass, options) => {
                const data = {
                    action: "Delete",
                    model: "ValuationClass",
                    model_id: valuationClass.id,
                    old_values: JSON.stringify(valuationClass.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },

            beforeUpsert: async (newKeyword, options) => {
                const { code } = newKeyword

                const existing = await options.models.ValuationClass.findOne({
                    where: { code },
                    transaction: options.transaction,
                })

                const action = existing ? "Update" : "Create"
                const oldValues = existing ? existing.toJSON() : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (keyword, options) => {
                const [newKeyword] = keyword
                const oldValues = options.oldValues
                const action = options.action

                const data = {
                    action,
                    model: "ValuationClass",
                    model_id: newKeyword.id,
                    old_values: JSON.stringify(oldValues),
                    new_values: JSON.stringify(newKeyword.toJSON()),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            afterBulkCreate: async (records, options) => {
                for (const record of records) {
                    const data = {
                        action: "Create",
                        model: "ValuationClass",
                        model_id: record.id,
                        old_values: JSON.stringify({}),
                        new_values: JSON.stringify(record.toJSON()),
                        transaction: options.transaction,
                    }

                    await auditService.createAudit(
                        options.req,
                        data,
                        options.models
                    )
                }
            },
        },
    }
)

// ValuationClass.associate = (models) => {
//     ValuationClass.belongsTo(models.EuMaterial, {
//         foreignKey: "material_number",
//         as: "eu_materials",
//     })
// }

module.exports = ValuationClass