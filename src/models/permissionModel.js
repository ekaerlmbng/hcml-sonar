const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")

const Permission = sequelize.define(
    "Permission",
    {
        sub_menu_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "SubMenu",
                key: "sub_menu_code",
            },
        },
        permission_code: {
            type: DataTypes.STRING,
            primaryKey: true,
            unique: true,
            allowNull: false,
        },
        permission_name: {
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
        tableName: "permissions",
        createdAt: "created_at",
        updatedAt: "updated_at",
    }
)

Permission.associate = (models) => {
    Permission.belongsToMany(models.Role, {
        through: models.RoleHasPermission,
        foreignKey: "permission_code",
        as: "roles",
    })

    Permission.belongsTo(models.SubMenu, {
        foreignKey: "sub_menu_code",
        as: "sub_menu",
    })
}

module.exports = Permission
