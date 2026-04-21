const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const WorkflowCondition = sequelize.define(
    "WorkflowCondition",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        wfc_code: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        wf_code: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        condition: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        timestamps: true,
        tableName: "workflow_conditions",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (workflowCondition, options) => {
                const data = {
                    action: "Create",
                    model: "WorkflowCondition",
                    model_id: workflowCondition.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(workflowCondition.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (workflowCondition, options) => {
                const data = {
                    action: "Update",
                    model: "WorkflowCondition",
                    model_id: workflowCondition.id,
                    old_values: JSON.stringify(
                        workflowCondition._previousDataValues
                    ),
                    new_values: JSON.stringify(workflowCondition.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (workflowCondition, options) => {
                const data = {
                    action: "Delete",
                    model: "WorkflowCondition",
                    model_id: workflowCondition.id,
                    old_values: JSON.stringify(workflowCondition.toJSON()),
                    new_values: JSON.stringify({}),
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

WorkflowCondition.associate = (models) => {
    WorkflowCondition.hasMany(models.WorkflowStep, {
        foreignKey: "wfc_code",
        as: "workflow_steps",
    })

    WorkflowCondition.hasMany(models.WorkflowConditionParam, {
        foreignKey: "wfc_code",
        as: "params",
    })
}

module.exports = WorkflowCondition
