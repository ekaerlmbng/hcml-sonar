const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const WorkflowUpdateValue = sequelize.define(
    "WorkflowUpdateValue",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        wf_step_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "WorkflowStep",
                key: "wf_step_code",
            },
        },
        table_object_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "TableObject",
                key: "table_object_code",
            },
        },
        key: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        column: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        value: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
    },
    {
        timestamps: true,
        tableName: "workflow_update_values",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (workflowUpdateValue, options) => {
                const data = {
                    action: "Create",
                    model: "WorkflowUpdateValue",
                    model_id: workflowUpdateValue.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(workflowUpdateValue.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (workflowUpdateValue, options) => {
                const data = {
                    action: "Update",
                    model: "WorkflowUpdateValue",
                    model_id: workflowUpdateValue.id,
                    old_values: JSON.stringify(
                        workflowUpdateValue._previousDataValues
                    ),
                    new_values: JSON.stringify(workflowUpdateValue.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (workflowUpdateValue, options) => {
                const data = {
                    action: "Delete",
                    model: "WorkflowUpdateValue",
                    model_id: workflowUpdateValue.id,
                    old_values: JSON.stringify(workflowUpdateValue.toJSON()),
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

WorkflowUpdateValue.associate = (models) => {
    WorkflowUpdateValue.belongsTo(models.WorkflowStep, {
        foreignKey: "wf_step_code",
        as: "workflow_steps",
    })

    WorkflowUpdateValue.belongsTo(models.TableObject, {
        foreignKey: "table_object_code",
        as: "table_objects",
    })
}

module.exports = WorkflowUpdateValue
