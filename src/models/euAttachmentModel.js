const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const EuAttachment = sequelize.define(
    "EuAttachment",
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

        filepath: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        tableName: "eu_attachments",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (euAttachment, options) => {
                const data = {
                    action: "Create",
                    model: "EuAttachment",
                    model_id: euAttachment.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(euAttachment.toJSON()),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },

            beforeUpdate: async (euAttachment, options) => {
                const data = {
                    action: "Update",
                    model: "EuAttachment",
                    model_id: euAttachment.id,
                    old_values: JSON.stringify(
                        euAttachment._previousDataValues
                    ),
                    new_values: JSON.stringify(euAttachment.toJSON()),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },

            beforeDestroy: async (euAttachment, options) => {
                const data = {
                    action: "Delete",
                    model: "EuAttachment",
                    model_id: euAttachment.id,
                    old_values: JSON.stringify(euAttachment.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },

            beforeUpsert: async (newEuAttachment, options) => {
                const { id } = newEuAttachment

                const existing = await options.models.EuAttachment.findOne({
                    where: { id },
                    transaction: options.transaction,
                })

                const action = existing ? "Update" : "Create"
                const oldValues = existing ? existing.toJSON() : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (euAttachment, options) => {
                const [newEuAttachment] = euAttachment
                const oldValues = options.oldValues
                const action = options.action

                const data = {
                    action,
                    model: "EuAttachment",
                    model_id: newEuAttachment.id,
                    old_values: JSON.stringify(oldValues),
                    new_values: JSON.stringify(newEuAttachment.toJSON()),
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
                        model: "EuAttachment",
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

EuAttachment.associate = (models) => {
    EuAttachment.belongsTo(models.EuMaterial, {
        foreignKey: "material_number",
        as: "eu_materials",
    })
}

module.exports = EuAttachment