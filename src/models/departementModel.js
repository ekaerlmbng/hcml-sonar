const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const Departement = sequelize.define(
    "Departement",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        departement_id: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        departement_name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        purchasing_group: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: "PurchasingGroup",
                key: "purchasing_group",
            },
        },
        cc_person: {
            type: DataTypes.TEXT,
            allowNull: true,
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
        tableName: "departements",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (departement, options) => {
                const data = {
                    action: "Create",
                    model: "Departement",
                    model_id: departement.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(departement.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (departement, options) => {
                const data = {
                    action: "Update",
                    model: "Departement",
                    model_id: departement.id,
                    old_values: JSON.stringify(
                        departement._previousDataValues
                    ),
                    new_values: JSON.stringify(departement.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (departement, options) => {
                const data = {
                    action: "Delete",
                    model: "Departement",
                    model_id: departement.id,
                    old_values: JSON.stringify(departement.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newDepartement, options) => {
                const { departement_id } = newDepartement

                const existingDepartement =
                    await options.models.Departement.findOne({
                        where: { departement_id: departement_id },
                        transaction: options.transaction,
                    })

                const action = existingDepartement ? "Update" : "Create"

                const oldValues = existingDepartement
                    ? existingDepartement.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (departement, options) => {
                const [newDepartement] = departement
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newDepartement.toJSON()
                const modelId = newDepartement.id

                const data = {
                    action: action,
                    model: "Departement",
                    model_id: modelId,
                    old_values: JSON.stringify(oldValues),
                    new_values: JSON.stringify(newValues),
                    transaction: options.transaction,
                }

                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
        }
    }
)

Departement.associate = (models) => {
    Departement.belongsTo(models.PurchasingGroup, {
        foreignKey: "purchasing_group",
        as: "purchasing_groups",
    })

    Departement.hasMany(models.User, {
        foreignKey: "departement_id",
        as: "users",
    })
}

module.exports = Departement