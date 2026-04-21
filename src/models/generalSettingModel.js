const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const GeneralSetting = sequelize.define(
    "GeneralSetting",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        code: {
            type: DataTypes.STRING,
            primaryKey: true,
            unique: true,
            allowNull: false,
        },
        description: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        data: {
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
        tableName: "general_settings",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            beforeUpdate: async (setting, options) => {
                const data = {
                    action: "Update",
                    model: "GeneralSetting",
                    model_id: setting.id,
                    old_values: JSON.stringify(options.setting.toJSON()),
                    new_values: JSON.stringify(setting.toJSON()),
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

module.exports = GeneralSetting
