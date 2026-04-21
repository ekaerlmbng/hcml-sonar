const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const User = sequelize.define(
    "User",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        user_code: {
            type: DataTypes.STRING,
            primaryKey: true,
            unique: true,
            allowNull: false,
        },
        username: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        password: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: true,
            unique: true,
        },
        phone: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        user_image: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        supervisor: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        vendor_number: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        position_id: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "Position",
                key: "position_code",
            },
        },
        departement_id: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "Departement",
                key: "departement_id",
            },
        },
        status: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        client: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        token_version: {
            type: DataTypes.INTEGER,
            allowNull: false,
            default:0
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
        tableName: "users",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (user, options) => {
                const data = {
                    action: "Create",
                    model: "User",
                    model_id: user.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(user.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (user, options) => {
                const data = {
                    action: "Update",
                    model: "User",
                    model_id: user.id,
                    old_values: JSON.stringify(user._previousDataValues),
                    new_values: JSON.stringify(user.toJSON()),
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

User.associate = (models) => {
    User.belongsToMany(models.Role, {
        through: models.UserHasRole, // Junction table
        foreignKey: "user_code", // Key in UserHasRoles referencing User
        as: "roles",
    })

    User.hasMany(models.Notification, {
        foreignKey: "user_code",
        as: "users",
    })

    User.hasMany(models.TransactionLog, {
        foreignKey: "executed_by",
        as: "transaction_logs",
    })

    // User.hasMany(models.ExpeditingRecipient, {
    //     foreignKey: "recipient",
    //     as: "expediting_recipients",
    // })

    User.belongsTo(models.Departement, {
        foreignKey: "departement_id",
        as: "departements",
    })
}

module.exports = User
