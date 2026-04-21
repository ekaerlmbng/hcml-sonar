const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const Menu = sequelize.define(
    "Menu",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        menu_code: {
            type: DataTypes.STRING,
            primaryKey: true,
            unique: true,
            allowNull: false,
        },
        menu_name: {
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
        tableName: "menus",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            beforeUpdate: async (menu, options) => {
                const data = {
                    action: "Update",
                    model: "Menu",
                    model_id: menu.id,
                    old_values: JSON.stringify(options.menu.toJSON()),
                    new_values: JSON.stringify(menu.toJSON()),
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

Menu.associate = (models) => {
    Menu.hasMany(models.SubMenu, {
        foreignKey: "menu_code", // Key in UserHasRoles referencing User
        as: "sub_menus",
    })
}

module.exports = Menu
