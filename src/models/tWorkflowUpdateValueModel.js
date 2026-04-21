const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const TWorkflowUpdateValue = sequelize.define(
    "TWorkflowUpdateValue",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        t_wf_step_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "TWorkflowStep",
                key: "t_wf_step_code",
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
        tableName: "t_workflow_update_values",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (tWorkflowUpdateValue, options) => {
                const data = {
                    action: "Create",
                    model: "TWorkflowUpdateValue",
                    model_id: tWorkflowUpdateValue.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(tWorkflowUpdateValue.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (tWorkflowUpdateValue, options) => {
                const data = {
                    action: "Update",
                    model: "TWorkflowUpdateValue",
                    model_id: tWorkflowUpdateValue.id,
                    old_values: JSON.stringify(
                        tWorkflowUpdateValue._previousDataValues
                    ),
                    new_values: JSON.stringify(tWorkflowUpdateValue.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (tWorkflowUpdateValue, options) => {
                const data = {
                    action: "Delete",
                    model: "TWorkflowUpdateValue",
                    model_id: tWorkflowUpdateValue.id,
                    old_values: JSON.stringify(tWorkflowUpdateValue.toJSON()),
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

module.exports = TWorkflowUpdateValue
