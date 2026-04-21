const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const WorkflowConditionParamValue = sequelize.define(
    "WorkflowConditionParamValue",
    {
        wfcp_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "WorkflowConditionParam", // Ensure this matches the model name
                key: "wfcp_code",
            },
        },
        operation: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        from: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        to: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    },
    {
        timestamps: true,
        tableName: "workflow_condition_param_values",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (workflowConditionParamValue, options) => {
                const data = {
                    action: "Create",
                    model: "WorkflowConditionParamValue",
                    model_id: workflowConditionParamValue.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(
                        workflowConditionParamValue.toJSON()
                    ),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            afterBulkCreate: async (workflowConditionParamValues, options) => {
                const auditData = workflowConditionParamValues.map(
                    (workflowConditionParamValue) => ({
                        action: "Create",
                        model: "WorkflowConditionParamValue",
                        model_id: workflowConditionParamValue.id,
                        old_values: JSON.stringify({}),
                        new_values: JSON.stringify(
                            workflowConditionParamValue.toJSON()
                        ),
                        transaction: options.transaction,
                    })
                )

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
            beforeUpdate: async (workflowConditionParamValue, options) => {
                const data = {
                    action: "Update",
                    model: "WorkflowConditionParamValue",
                    model_id: workflowConditionParamValue.id,
                    old_values: JSON.stringify(
                        workflowConditionParamValue._previousDataValues
                    ),
                    new_values: JSON.stringify(
                        workflowConditionParamValue.toJSON()
                    ),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (workflowConditionParamValue, options) => {
                const data = {
                    action: "Delete",
                    model: "WorkflowConditionParamValue",
                    model_id: workflowConditionParamValue.id,
                    old_values: JSON.stringify(
                        workflowConditionParamValue.toJSON()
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
        },
    }
)

WorkflowConditionParamValue.associate = (models) => {
    WorkflowConditionParamValue.belongsTo(models.WorkflowConditionParam, {
        foreignKey: "wfcp_code",
        as: "workflowConditionParam", // Alias for the reverse association
    })
}

module.exports = WorkflowConditionParamValue
