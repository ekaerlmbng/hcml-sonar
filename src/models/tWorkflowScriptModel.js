const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const TWorkflowScript = sequelize.define(
    "TWorkflowScript",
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
        script_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "Script",
                key: "script_code",
            },
        },
    },
    {
        timestamps: true,
        tableName: "t_workflow_scripts",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (tWorkflowScript, options) => {
                const data = {
                    action: "Create",
                    model: "TWorkflowScript",
                    model_id: tWorkflowScript.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(tWorkflowScript.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (tWorkflowScript, options) => {
                const data = {
                    action: "Update",
                    model: "TWorkflowScript",
                    model_id: tWorkflowScript.id,
                    old_values: JSON.stringify(
                        tWorkflowScript._previousDataValues
                    ),
                    new_values: JSON.stringify(tWorkflowScript.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (tWorkflowScript, options) => {
                const data = {
                    action: "Delete",
                    model: "TWorkflowScript",
                    model_id: tWorkflowScript.id,
                    old_values: JSON.stringify(tWorkflowScript.toJSON()),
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

module.exports = TWorkflowScript
