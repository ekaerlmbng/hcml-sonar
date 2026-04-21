const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const TWorkflow = sequelize.define(
    "TWorkflow",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        t_workflow_number: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        wf_code: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        type: {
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
        key: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        next_step: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        status: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        current_log: {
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
        tableName: "t_workflows",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (tWorkflow, options) => {
                const data = {
                    action: "Create",
                    model: "TWorkflow",
                    model_id: tWorkflow.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(tWorkflow.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (tWorkflow, options) => {
                const data = {
                    action: "Update",
                    model: "TWorkflow",
                    model_id: tWorkflow.id,
                    old_values: JSON.stringify(tWorkflow._previousDataValues),
                    new_values: JSON.stringify(tWorkflow.toJSON()),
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

TWorkflow.associate = (models) => {
    TWorkflow.belongsTo(models.TWorkflowStep, {
        foreignKey: "next_step",
        targetKey: "wf_step_code",
        as: "current_step",
    });
}


module.exports = TWorkflow
