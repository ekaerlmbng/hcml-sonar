const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const ManufacturModel = sequelize.define(
    "Manufactur",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        manufacture_code: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        manufacture_name: {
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
        tableName: "manufactures",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (manufactur, options) => {
                const data = {
                    action: "Create",
                    model: "Manufactur",
                    model_id: manufactur.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(manufactur.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (manufactur, options) => {
                const data = {
                    action: "Update",
                    model: "Manufactur",
                    model_id: manufactur.id,
                    old_values: JSON.stringify(
                        manufactur._previousDataValues
                    ),
                    new_values: JSON.stringify(manufactur.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (manufactur, options) => {
                const data = {
                    action: "Delete",
                    model: "Manufactur",
                    model_id: manufactur.id,
                    old_values: JSON.stringify(manufactur.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newManufactur, options) => {
                const {manufacture_code} = newManufactur
                const existingManufactur =
                    await options.models.Manufactur.findOne({
                        where: { manufacture_code: manufacture_code },
                        transaction: options.transaction,
                    })

                const action = existingManufactur ? "Update" : "Create"

                const oldValues = existingManufactur
                    ? existingManufactur.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (manufactur, options) => {
                const [newManufactur] = manufactur
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newManufactur.toJSON()
                const modelId = newManufactur.id

                const data = {
                    action: action,
                    model: "Manufactur",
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
        }
    }
)

ManufacturModel.associate = (models) => {
    ManufacturModel.belongsTo(models.EuManufacturers, {
        foreignKey: "manufacture_code",
        as: "eu_manufacturers",
    })
}

module.exports = ManufacturModel
