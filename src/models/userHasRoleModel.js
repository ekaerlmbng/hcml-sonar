const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const UserHasRole = sequelize.define(
    "UserHasRole",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        user_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "User",
                key: "user_code",
            },
        },
        role_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "Role",
                key: "role_code",
            },
        },
    },
    {
        timestamps: true,
        tableName: "user_has_roles",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterBulkCreate: async (userRoles, options) => {
                const auditData = userRoles.map((userRole) => ({
                    action: "Create",
                    model: "UserHasRole",
                    model_id: userRole.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(userRole.toJSON()),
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
            beforeDestroy: async (userRole, options) => {
                const data = {
                    action: "Delete",
                    model: "UserHasRole",
                    model_id: userRole.id,
                    old_values: JSON.stringify(userRole.toJSON()),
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

// UserHasRole.associate = (models) => {
//     UserHasRole.belongsTo(models.Role, {
//         foreignKey: "role_code",
//         as: "roles",
//     })
// }

module.exports = UserHasRole
