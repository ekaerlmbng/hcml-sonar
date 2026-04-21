const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const OrderSettlementRule = sequelize.define(
    "OrderSettlementRule",
    {
        id: {
            type: DataTypes.INTEGER,
            unique: true,
        },
        settlement_rule: {
            type: DataTypes.STRING,
            unique: true,
            primaryKey: true,
            allowNull: false,
        },
        order_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "Order",
                key: "order_code",
            },
        },
        object_number: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        distribution_sequence: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        category: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        settlement_receiver: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        percentage: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        settlement_type: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        distribution_rule_group: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        del_indicator: {
            type: DataTypes.STRING,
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
        tableName: "order_settlement_rules",
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterBulkCreate: async (orderSettlementRule, options) => {
                const auditData = orderSettlementRule.map((rolePermission) => ({
                    action: "Create",
                    model: "OrderSettlementRule",
                    model_id: rolePermission.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(rolePermission.toJSON()),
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
            afterCreate: async (orderSettlementRule, options) => {
                const data = {
                    action: "Create",
                    model: "OrderSettlementRule",
                    model_id: orderSettlementRule.id,
                    old_values: JSON.stringify({}),
                    new_values: JSON.stringify(orderSettlementRule.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpdate: async (orderSettlementRule, options) => {
                const data = {
                    action: "Update",
                    model: "OrderSettlementRule",
                    model_id: orderSettlementRule.id,
                    old_values: JSON.stringify(
                        orderSettlementRule._previousDataValues
                    ),
                    new_values: JSON.stringify(orderSettlementRule.toJSON()),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeDestroy: async (orderSettlementRule, options) => {
                const data = {
                    action: "Delete",
                    model: "OrderSettlementRule",
                    model_id: orderSettlementRule.id,
                    old_values: JSON.stringify(orderSettlementRule.toJSON()),
                    new_values: JSON.stringify({}),
                    transaction: options.transaction,
                }
                await auditService.createAudit(
                    options.req,
                    data,
                    options.models
                )
            },
            beforeUpsert: async (newOrderSettlementRule, options) => {
                const { settlement_rule } = newOrderSettlementRule

                const existingOrderSettlementRule =
                    await options.models.OrderSettlementRule.findOne({
                        where: { settlement_rule: settlement_rule },
                        transaction: options.transaction,
                    })

                const action = existingOrderSettlementRule ? "Update" : "Create"

                const oldValues = existingOrderSettlementRule
                    ? existingOrderSettlementRule.toJSON()
                    : {}

                options.oldValues = oldValues
                options.action = action
            },

            afterUpsert: async (orderSettlementRule, options) => {
                const [newOrderSettlementRule] = orderSettlementRule
                const oldValues = options.oldValues
                const action = options.action

                const newValues = newOrderSettlementRule.toJSON()
                const modelId = newOrderSettlementRule.id

                const data = {
                    action: action,
                    model: "OrderSettlementRule",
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
        },
    }
)

OrderSettlementRule.associate = (models) => {}

module.exports = OrderSettlementRule
