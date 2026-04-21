const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const Script = sequelize.define(
    "Script",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        script_code: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        description: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        action: {
            type: DataTypes.STRING,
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
        tableName: "scripts",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (script, options) => {
                const data = {
                    action: "Create",
                    model: "Script",
                    model_id: script.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(script.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (script, options) => {
                const data = {
                    action: "Update",
                    model: "Script",
                    model_id: script.id,
                    old_values: JSON.stringify(script._previousDataValues),
                    new_values: JSON.stringify(script.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (script, options) => {
                const data = {
                    action: "Delete",
                    model: "Script",
                    model_id: script.id,
                    old_values: JSON.stringify(script.toJSON()),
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

Script.associate = (models) => {
    Script.belongsToMany(models.WorkflowStep, {
        through: models.WorkflowScript,
        foreignKey: "script_code",
        as: "workflow_steps",
    })

    Script.hasMany(models.WorkflowScript, {
        foreignKey: "script_code",
        as: "workflow_scripts",
    })
}

module.exports = Script
