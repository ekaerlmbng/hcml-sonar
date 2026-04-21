const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const Expediting = sequelize.define(
    "Expediting",
    {
        id: {
            type: DataTypes.STRING,
            unique: true,
        },
        expediting_number: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        representative_name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        representative_phone: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        destination: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        departure_date: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        arrival_date: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        delivery_method: {
            allowNull: false,
            type: DataTypes.STRING,
        },
        driver_name: {
            allowNull: true,
            type: DataTypes.STRING,
        },
        driver_phone: {
            allowNull: true,
            type: DataTypes.STRING,
        },
        police_number: {
            allowNull: true,
            type: DataTypes.STRING,
        },
        sim: {
            allowNull: true,
            type: DataTypes.TEXT,
        },
        stnk: {
            allowNull: true,
            type: DataTypes.TEXT,
        },
        keur: {
            allowNull: true,
            type: DataTypes.TEXT,
        },
        resi_number: {
            allowNull: true,
            type: DataTypes.STRING,
        },
        other_method: {
            allowNull: true,
            type: DataTypes.STRING,
        },
        status: {
            allowNull: false,
            type: DataTypes.STRING,
        },
        approval_level: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        incoterms: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        delivery_order: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        purchase_order: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        coc: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        coo: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        vendor_number: {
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
        tableName: "expediting",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (expediting, options) => {
                const data = {
                    action: "Create",
                    model: "Expediting",
                    model_id: expediting.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(expediting.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (expediting, options) => {
                const data = {
                    action: "Update",
                    model: "Expediting",
                    model_id: expediting.id,
                    old_values: JSON.stringify(
                        expediting._previousDataValues
                    ),
                    new_values: JSON.stringify(expediting.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (expediting, options) => {
                const data = {
                    action: "Delete",
                    model: "Expediting",
                    model_id: expediting.id,
                    old_values: JSON.stringify(expediting.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            }
        }
    }
)

Expediting.associate = (models) => {
    Expediting.hasMany(models.ExpeditingItem, {
        foreignKey: "expediting_number",
        as: "expediting_items",
    })

    Expediting.hasMany(models.ExpeditingRecipient, {
        foreignKey: "expediting_number",
        as: "expediting_recipients",
    })

    Expediting.belongsTo(models.User, {
        foreignKey: "created_by",
        as: "created_by_expediting",
    })
}

module.exports = Expediting