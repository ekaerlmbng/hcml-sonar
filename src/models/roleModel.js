const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const Role = sequelize.define(
    "Role",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        role_code: {
            type: DataTypes.STRING,
            primaryKey: true,
            unique: true,
            allowNull: false,
        },
        role_name: {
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
        tableName: "roles",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (role, options) => {
                const data = {
                    action: "Create",
                    model: "Role",
                    model_id: role.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(role.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (role, options) => {
                const data = {
                    action: "Update",
                    model: "Role",
                    model_id: role.id,
                    old_values: JSON.stringify(role._previousDataValues),
                    new_values: JSON.stringify(role.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (role, options) => {
                const data = {
                    action: "Delete",
                    model: "Role",
                    model_id: role.id,
                    old_values: JSON.stringify(role.toJSON()),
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

Role.associate = (models) => {
    Role.belongsToMany(models.User, {
        through: models.UserHasRole,
        foreignKey: "role_code",
        as: "users",
    })

    Role.belongsToMany(models.Permission, {
        through: models.RoleHasPermission,
        foreignKey: "role_code",
        as: "permissions",
    })
}

module.exports = Role
