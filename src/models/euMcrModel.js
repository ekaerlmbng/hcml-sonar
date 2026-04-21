const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const EuMcr = sequelize.define(
    "EuMcr",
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

        mcr_number: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "Emcr",
                key: "mcr_number",
            },
        },
    },
    {
        tableName: "eu_mcrs",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (euMcr, options) => {
                const data = {
                    action: "Create",
                    model: "EuMcr",
                    model_id: euMcr.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(euMcr.toJSON()),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },

            beforeUpdate: async (euMcr, options) => {
                const data = {
                    action: "Update",
                    model: "EuMcr",
                    model_id: euMcr.id,
                    old_values: JSON.stringify(
                        euMcr._previousDataValues
                    ),
                    new_values: JSON.stringify(euMcr.toJSON()),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },

            beforeDestroy: async (euMcr, options) => {
                const data = {
                    action: "Delete",
                    model: "EuMcr",
                    model_id: euMcr.id,
                    old_values: JSON.stringify(euMcr.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },

            beforeUpsert: async (newMcr, options) => {
                const { id } = newMcr

                const existing = await options.models.EuMcr.findOne({
                    where: { id },
                    transaction: options.transaction,
                })

                options.oldValues = existing ? existing.toJSON() : {}
                options.action = existing ? "Update" : "Create"
            },

            afterUpsert: async (mcr, options) => {
                const [newMcr] = mcr

                const data = {
                    action: options.action,
                    model: "EuMcr",
                    model_id: newMcr.id,
                    old_values: JSON.stringify(options.oldValues),
                    new_values: JSON.stringify(newMcr.toJSON()),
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

EuMcr.associate = (models) => {
    EuMcr.belongsTo(models.EuMaterial, {
        foreignKey: "material_number",
        as: "eu_materials",
    })

    EuMcr.belongsTo(models.Emcr, {
        foreignKey: "mcr_number",
        as: "emcrs",
    })
}

module.exports = EuMcr
