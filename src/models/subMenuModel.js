const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const SubMenu = sequelize.define(
    "SubMenu",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        sub_menu_code: {
            type: DataTypes.STRING,
            primaryKey: true,
            unique: true,
            allowNull: false,
        },
        menu_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "Menu",
                key: "menu_code",
            },
        },
        sub_menu_name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        status: {
            type: DataTypes.BOOLEAN,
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
        tableName: "sub_menus",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            beforeUpdate: async (subMenu, options) => {
                const data = {
                    action: "Update",
                    model: "SubMenu",
                    model_id: subMenu.id,
                    old_values: JSON.stringify(options.subMenu.toJSON()),
                    new_values: JSON.stringify(subMenu.toJSON()),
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

SubMenu.associate = (models) => {
    SubMenu.belongsTo(models.Menu, {
        foreignKey: "menu_code",
        as: "menus",
    })

    SubMenu.hasMany(models.Permission, {
        foreignKey: "sub_menu_code", // Key in UserHasRoles referencing User
        as: "permissions",
    })
}

module.exports = SubMenu
