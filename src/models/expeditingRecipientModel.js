const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const ExpeditingRecipient = sequelize.define(
    "ExpeditingRecipient",
    {
        expediting_number: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "Expediting",
                key: "expediting_number",
            },
        },
        recipient: {
            allowNull: false,
            type: DataTypes.STRING,
        },
        po_number: {
            allowNull: false,
            type: DataTypes.STRING,
            references: {
                model: "PurchaseOrder",
                key: "po_number",
            }
        },
    },
    {
        timestamps: true,
        tableName: "expediting_recipients",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks:{
            afterCreate: async (expeditingRecipient, options) => {
                const data = {
                    action: "Create",
                    model: "ExpeditingRecipient",
                    model_id: expeditingRecipient.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(expeditingRecipient.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (expeditingRecipient, options) => {
                const data = {
                    action: "Update",
                    model: "ExpeditingRecipient",
                    model_id: expeditingRecipient.id,
                    old_values: JSON.stringify(
                        expeditingRecipient._previousDataValues
                    ),
                    new_values: JSON.stringify(expeditingRecipient.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (expeditingRecipient, options) => {
                const data = {
                    action: "Delete",
                    model: "ExpeditingRecipient",
                    model_id: expeditingRecipient.id,
                    old_values: JSON.stringify(expeditingRecipient.toJSON()),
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

ExpeditingRecipient.associate = (models) => {
    ExpeditingRecipient.belongsTo(models.Expediting, {
        foreignKey: "expediting_number",
        as: "expediting",
    })

    // ExpeditingRecipient.belongsTo(models.User, {
    //     foreignKey: "recipient",
    //     as: "users",
    // })

    ExpeditingRecipient.belongsTo(models.PurchaseOrder, {
        foreignKey: "po_number",
        as: "purchase_orders",
    })
}

module.exports = ExpeditingRecipient