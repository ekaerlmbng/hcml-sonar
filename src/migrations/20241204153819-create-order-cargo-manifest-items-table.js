"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("order_cargo_manifest_items", {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER,
            },
            cargo_manifest_code: {
                allowNull: false,
                type: Sequelize.STRING,
                references: {
                    model: "order_cargo_manifests",
                    key: "cargo_manifest_code",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            company: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            packaging_qty: {
                type: Sequelize.INTEGER,
                allowNull: true,
            },
            packaging: {
                type: Sequelize.STRING,
                allowNull: true,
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
            sn_pn: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            reference: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            height: {
                type: Sequelize.INTEGER,
                allowNull: true,
            },
            length: {
                type: Sequelize.INTEGER,
                allowNull: true,
            },
            width: {
                type: Sequelize.INTEGER,
                allowNull: true,
            },
            volume: {
                type: Sequelize.INTEGER,
                allowNull: true,
            },
            weight: {
                type: Sequelize.INTEGER,
                allowNull: true,
            },
            remarks: {
                type: Sequelize.TEXT,
                allowNull: true,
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
        await queryInterface.dropTable("order_cargo_manifest_items")
    },
}
