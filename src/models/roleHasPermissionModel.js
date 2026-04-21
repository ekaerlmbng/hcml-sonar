const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const RoleHasPermission = sequelize.define(
    "RoleHasPermission",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        role_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "Role",
                key: "role_code",
            },
        },
        permission_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "Permission",
                key: "permission_code",
            },
        },
    },
    {
        timestamps: true,
        tableName: "role_has_permissions",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterBulkCreate: async (roleHasPermissions, options) => {
                const auditData = roleHasPermissions.map((rolePermission) => ({
                    action: "Create",
                    model: "RoleHasPermission",
                    model_id: rolePermission.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(rolePermission.toJSON()),
                    transaction: options.transaction,
                }))

                await Promise.all(
                    auditData.map((data) =>
                        auditService.createAudit(
                            options.req,
                            data,
                            options.models
                        )
                    )
                )
            },
            beforeDestroy: async (rolePermission, options) => {
                const data = {
                    action: "Delete",
                    model: "RoleHasPermission",
                    model_id: rolePermission.id,
                    old_values: JSON.stringify(rolePermission.toJSON()),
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

module.exports = RoleHasPermission
