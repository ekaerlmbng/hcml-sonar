const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const MrpType = sequelize.define(
    "MrpType",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        mrp_type: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        mrp_type_description: {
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
        tableName: "mrp_types",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (mrpType, options) => {
                const data = {
                    action: "Create",
                    model: "MrpType",
                    model_id: mrpType.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(mrpType.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (mrpType, options) => {
                const data = {
                    action: "Update",
                    model: "MrpType",
                    model_id: mrpType.id,
                    old_values: JSON.stringify(
                        mrpType._previousDataValues
                    ),
                    new_values: JSON.stringify(mrpType.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (mrpType, options) => {
                const data = {
                    action: "Delete",
                    model: "MrpType",
                    model_id: mrpType.id,
                    old_values: JSON.stringify(mrpType.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newMrpType, options) => {
                const { mrp_type } = newMrpType

                const existingMrpType =
                    await options.models.MrpType.findOne({
                        where: { mrp_type: mrp_type },
                        transaction: options.transaction,
                    })

                const action = existingMrpType ? "Update" : "Create"

                const oldValues = existingMrpType
                    ? existingMrpType.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (mrpType, options) => {
                const [newMrpType] = mrpType
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newMrpType.toJSON()
                const modelId = newMrpType.id

                const data = {
                    action: action,
                    model: "MrpType",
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

module.exports = MrpType
