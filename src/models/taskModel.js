const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const Task = sequelize.define(
    "Task",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        task_code: {
            type: DataTypes.STRING,
            primaryKey: true,
            unique: true,
            allowNull: false,
        },
        task: {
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
        view_target: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        view_url: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        process_target: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        process_url: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        duration: {
            type: DataTypes.INTEGER,
            allowNull: true,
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
        tableName: "tasks",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (task, options) => {
                const data = {
                    action: "Create",
                    model: "Task",
                    model_id: task.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(task.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (task, options) => {
                const data = {
                    action: "Update",
                    model: "Task",
                    model_id: task.id,
                    old_values: JSON.stringify(task._previousDataValues),
                    new_values: JSON.stringify(task.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (task, options) => {
                const data = {
                    action: "Delete",
                    model: "Task",
                    model_id: task.id,
                    old_values: JSON.stringify(task.toJSON()),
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

Task.associate = (models) => {
    Task.hasMany(models.TaskMenu, {
        foreignKey: "task_code",
        as: "task_menus",
    })

    Task.belongsToMany(models.WorkflowStep, {
        through: models.WorkflowApproval,
        foreignKey: "task_code",
        as: "workflow_steps",
    })

    Task.hasOne(models.WorkflowApproval, {
        foreignKey: "task_code",
        as: "workflow_approvals",
    })

    Task.hasMany(models.TWorkflowApproval, {
        foreignKey: "task_code",
        as: "t_workflow_approvals",
    })
}

module.exports = Task
