const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const EuCharacteristicValue = sequelize.define(
    "EuCharacteristicValue",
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

        cin_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "CharacteristicItemName",
                key: "code",
            },
        },

        cinv_code: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "CharacteristicItemNameValue",
                key: "cinv_code",
            },
        },

        view: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        is_multiple: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: false,
        },
    },
    {
        tableName: "eu_characteristic_values",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (euCharacteristicValue, options) => {
                const data = {
                    action: "Create",
                    model: "EuCharacteristicValue",
                    model_id: euCharacteristicValue.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(
                        euCharacteristicValue.toJSON()
                    ),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },

            beforeUpdate: async (euCharacteristicValue, options) => {
                const data = {
                    action: "Update",
                    model: "EuCharacteristicValue",
                    model_id: euCharacteristicValue.id,
                    old_values: JSON.stringify(
                        euCharacteristicValue._previousDataValues
                    ),
                    new_values: JSON.stringify(
                        euCharacteristicValue.toJSON()
                    ),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },

            beforeDestroy: async (euCharacteristicValue, options) => {
                const data = {
                    action: "Delete",
                    model: "EuCharacteristicValue",
                    model_id: euCharacteristicValue.id,
                    old_values: JSON.stringify(
                        euCharacteristicValue.toJSON()
                    ),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },

            beforeUpsert: async (newValue, options) => {
                const { id } = newValue

                const existing =
                    await options.models.EuCharacteristicValue.findOne({
                        where: { id },
                        transaction: options.transaction,
                    })

                const action = existing ? "Update" : "Create"
                const oldValues = existing ? existing.toJSON() : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (value, options) => {
                const [newValue] = value
                const oldValues = options.oldValues
                const action = options.action

                const data = {
                    action,
                    model: "EuCharacteristicValue",
                    model_id: newValue.id,
                    old_values: JSON.stringify(oldValues),
                    new_values: JSON.stringify(newValue.toJSON()),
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
                    model: "EuCharacteristicValue",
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
            },
        },
    }
)

EuCharacteristicValue.associate = (models) => {
    EuCharacteristicValue.belongsTo(models.EuMaterial, {
        foreignKey: "material_number",
        as: "eu_materials",
    })

    EuCharacteristicValue.belongsTo(models.CharacteristicItemName, {
        foreignKey: "cin_code",
        as: "characteristic_item_name",
    })

    EuCharacteristicValue.belongsTo(models.CharacteristicItemNameValue, {
        foreignKey: "cinv_code",
        as: "char_item_value",
    })
}

module.exports = EuCharacteristicValue