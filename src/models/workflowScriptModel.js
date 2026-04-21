const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const WorkflowScript = sequelize.define(
    "WorkflowScript",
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
        tableName: "workflow_scripts",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (workflowScript, options) => {
                const data = {
                    action: "Create",
                    model: "WorkflowScript",
                    model_id: workflowScript.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(workflowScript.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (workflowScript, options) => {
                const data = {
                    action: "Update",
                    model: "WorkflowScript",
                    model_id: workflowScript.id,
                    old_values: JSON.stringify(
                        workflowScript._previousDataValues
                    ),
                    new_values: JSON.stringify(workflowScript.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (workflowScript, options) => {
                const data = {
                    action: "Delete",
                    model: "WorkflowScript",
                    model_id: workflowScript.id,
                    old_values: JSON.stringify(workflowScript.toJSON()),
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

WorkflowScript.associate = (models) => {
    WorkflowScript.belongsTo(models.WorkflowStep, {
        foreignKey: "wf_step_code",
        as: "workflow_steps",
    })

    WorkflowScript.belongsTo(models.Script, {
        foreignKey: "script_code",
        as: "scripts",
    })
}

module.exports = WorkflowScript
