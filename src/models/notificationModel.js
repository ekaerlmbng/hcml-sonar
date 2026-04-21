const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const Notification = sequelize.define(
    "Notification",
    {
        notifiable_type: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        user_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "User",
                key: "user_code",
            },
        },
        notification_data: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
        },
        read_at: {
            type: DataTypes.DATE,
            allowNull: true,
        },
    },
    {
        timestamps: true,
        tableName: "notifications",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            beforeUpdate: async (notification, options) => {
                const oldValues = notification._previousDataValues
                const data = {
                    action: "Update",
                    model: "Notification",
                    model_id: notification.id,
                    old_values: JSON.stringify(oldValues),
                    new_values: JSON.stringify(notification.toJSON()),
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

Notification.associate = (models) => {
    Notification.belongsTo(models.User, {
        foreignKey: "user_code",
        as: "users",
    })
}

module.exports = Notification
