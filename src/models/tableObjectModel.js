const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const TableObject = sequelize.define(
    "TableObject",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        table_object_code: {
            type: DataTypes.STRING,
            primaryKey: true,
            unique: true,
            allowNull: false,
        },
        object: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        attribute: {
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
        tableName: "table_objects",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (tableObject, options) => {
                const data = {
                    action: "Create",
                    model: "TableObject",
                    model_id: tableObject.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(tableObject.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (tableObject, options) => {
                const data = {
                    action: "Update",
                    model: "TableObject",
                    model_id: tableObject.id,
                    old_values: JSON.stringify(tableObject._previousDataValues),
                    new_values: JSON.stringify(tableObject.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (tableObject, options) => {
                const data = {
                    action: "Delete",
                    model: "TableObject",
                    model_id: tableObject.id,
                    old_values: JSON.stringify(tableObject.toJSON()),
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

TableObject.associate = (models) => {
    TableObject.belongsToMany(models.WorkflowStep, {
        through: models.WorkflowUpdateValue,
        foreignKey: "table_object_code",
        as: "workflow_steps",
    })

    TableObject.hasMany(models.WorkflowUpdateValue, {
        foreignKey: "table_object_code",
        as: "workflow_update_values",
    })
}

module.exports = TableObject
