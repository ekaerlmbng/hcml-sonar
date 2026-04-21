const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const Workflow = sequelize.define(
    "Workflow",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        wf_code: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        workflow_type: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        source_type: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        source: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        status: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        created_by: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        updated_by: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        timestamps: true,
        tableName: "workflows",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (workflow, options) => {
                const data = {
                    action: "Create",
                    model: "Workflow",
                    model_id: workflow.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(workflow.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (workflow, options) => {
                const data = {
                    action: "Update",
                    model: "Workflow",
                    model_id: workflow.id,
                    old_values: JSON.stringify(workflow._previousDataValues),
                    new_values: JSON.stringify(workflow.toJSON()),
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

Workflow.associate = (models) => {
    Workflow.hasMany(models.WorkflowCondition, {
        foreignKey: "wf_code",
        as: "conditions",
    })
}

module.exports = Workflow
