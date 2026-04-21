const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const WorkflowConditionParam = sequelize.define(
    "WorkflowConditionParam",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        wfcp_code: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        wfc_code: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        param: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        timestamps: true,
        tableName: "workflow_condition_params",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterBulkCreate: async (workflowConditionParam, options) => {
                const auditData = workflowConditionParam.map((rolePermission) => ({
                    action: "Create",
                    model: "WorkflowConditionParam",
                    model_id: rolePermission.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(rolePermission.toJSON()),
                    transaction: options.transaction,
                }))

                await Promise.all(
                    auditData.map((data) =>
                        auditService.createAudit(
                            options.req,
                            data,
                            options.models
                        )
                    )
                )
            },
            afterCreate: async (workflowConditionParam, options) => {
                const data = {
                    action: "Create",
                    model: "WorkflowConditionParam",
                    model_id: workflowConditionParam.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(workflowConditionParam.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (workflowConditionParam, options) => {
                const data = {
                    action: "Update",
                    model: "WorkflowConditionParam",
                    model_id: workflowConditionParam.id,
                    old_values: JSON.stringify(
                        workflowConditionParam._previousDataValues
                    ),
                    new_values: JSON.stringify(workflowConditionParam.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (workflowConditionParam, options) => {
                const data = {
                    action: "Delete",
                    model: "WorkflowConditionParam",
                    model_id: workflowConditionParam.id,
                    old_values: JSON.stringify(workflowConditionParam.toJSON()),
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

WorkflowConditionParam.associate = (models) => {
    WorkflowConditionParam.hasMany(models.WorkflowConditionParamValue, {
        foreignKey: "wfcp_code",
        as: "values",
    })
}

module.exports = WorkflowConditionParam
