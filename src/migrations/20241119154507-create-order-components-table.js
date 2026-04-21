"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("order_components", {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER,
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
            material_number: {
                allowNull: false,
                type: Sequelize.STRING,
                references: {
                    model: "eu_materials",
                    key: "material_number",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            quantity: {
                type: Sequelize.INTEGER,
                allowNull: false,
            },
            reservation_number: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            reservation_item: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            activity_number: {
                type: Sequelize.STRING,
                allowNull: false,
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
        await queryInterface.dropTable("order_components")
    },
}
