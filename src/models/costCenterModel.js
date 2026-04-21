const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const CostCenter = sequelize.define(
    "CostCenter",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        cost_center: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        cost_center_desc: {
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
        tableName: "cost_centers",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (costCenter, options) => {
                const data = {
                    action: "Create",
                    model: "CostCenter",
                    model_id: costCenter.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(costCenter.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (costCenter, options) => {
                const data = {
                    action: "Update",
                    model: "CostCenter",
                    model_id: costCenter.id,
                    old_values: JSON.stringify(
                        costCenter._previousDataValues
                    ),
                    new_values: JSON.stringify(costCenter.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (costCenter, options) => {
                const data = {
                    action: "Delete",
                    model: "CostCenter",
                    model_id: costCenter.id,
                    old_values: JSON.stringify(costCenter.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newCostCenter, options) => {
                const { cost_center } = newCostCenter

                const existingCostCenter =
                    await options.models.CostCenter.findOne({
                        where: { cost_center: cost_center },
                        transaction: options.transaction,
                    })

                const action = existingCostCenter ? "Update" : "Create"

                const oldValues = existingCostCenter
                    ? existingCostCenter.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (costCenter, options) => {
                const [newCostCenter] = costCenter
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newCostCenter.toJSON()
                const modelId = newCostCenter.id

                const data = {
                    action: action,
                    model: "CostCenter",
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

CostCenter.associate = (models) => {
    CostCenter.belongsTo(models.FuncLocation, {
        foreignKey: "cost_center",
        as: "func_locations",
    })
}

module.exports = CostCenter
