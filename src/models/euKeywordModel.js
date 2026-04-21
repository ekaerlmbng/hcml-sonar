const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const EuKeyword = sequelize.define(
    "EuKeyword",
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

        keyword: {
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
        tableName: "eu_keywords",
        timestamps: true,

        // ⚠️ ikuti migration (typo dipertahankan)
        createdAt: "create_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (euKeyword, options) => {
                const data = {
                    action: "Create",
                    model: "EuKeyword",
                    model_id: euKeyword.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(euKeyword.toJSON()),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },

            beforeUpdate: async (euKeyword, options) => {
                const data = {
                    action: "Update",
                    model: "EuKeyword",
                    model_id: euKeyword.id,
                    old_values: JSON.stringify(
                        euKeyword._previousDataValues
                    ),
                    new_values: JSON.stringify(euKeyword.toJSON()),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },

            beforeDestroy: async (euKeyword, options) => {
                const data = {
                    action: "Delete",
                    model: "EuKeyword",
                    model_id: euKeyword.id,
                    old_values: JSON.stringify(euKeyword.toJSON()),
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
                const { id } = newKeyword

                const existing = await options.models.EuKeyword.findOne({
                    where: { id },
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
                    model: "EuKeyword",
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
                const auditPayload = records.map(record => ({
                    action: "Create",
                    model: "EuKeyword",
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

EuKeyword.associate = (models) => {
    EuKeyword.belongsTo(models.EuMaterial, {
        foreignKey: "material_number",
        as: "eu_materials",
    })
}

module.exports = EuKeyword