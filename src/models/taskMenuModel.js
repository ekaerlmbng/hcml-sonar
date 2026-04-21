const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const TaskMenu = sequelize.define(
    "TaskMenu",
    {
        parent_id: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        task_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "Task",
                key: "task_code",
            },
        },
        menu: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        icon: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        attribute: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        sequence: {
            type: DataTypes.INTEGER,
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
        tableName: "task_menus",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (taskMenu, options) => {
                const data = {
                    action: "Create",
                    model: "TaskMenu",
                    model_id: taskMenu.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(taskMenu.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (taskMenu, options) => {
                const data = {
                    action: "Update",
                    model: "TaskMenu",
                    model_id: taskMenu.id,
                    old_values: JSON.stringify(taskMenu._previousDataValues),
                    new_values: JSON.stringify(taskMenu.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (taskMenu, options) => {
                const data = {
                    action: "Delete",
                    model: "TaskMenu",
                    model_id: taskMenu.id,
                    old_values: JSON.stringify(taskMenu.toJSON()),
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

TaskMenu.associate = (models) => {
    TaskMenu.belongsTo(models.Task, {
        foreignKey: "task_code",
        as: "tasks",
    })
}

module.exports = TaskMenu
