"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("order_settlement_rules", {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER,
            },
            settlement_rule: {
                allowNull: false,
                primaryKey: true,
                type: Sequelize.STRING,
                unique: true,
            },
            order_code: {
                allowNull: false,
                type: Sequelize.STRING,
                references: {
                    model: "orders",
                    key: "order_code",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            object_number: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            distribution_sequence: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            category: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            settlement_receiver: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "cost_centers",
                    key: "cost_center",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            percentage: {
                type: Sequelize.INTEGER,
                allowNull: false,
            },
            settlement_type: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            distribution_rule_group: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            created_by: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "users",
                    key: "user_code",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            updated_by: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "users",
                    key: "user_code",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            created_at: {
                type: "timestamp",
                allowNull: false,
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
            },
            updated_at: {
                type: "timestamp",
                allowNull: false,
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
                onUpdate: Sequelize.literal("CURRENT_TIMESTAMP"),
            },
        })
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable("order_settlement_rules")
    },
}
