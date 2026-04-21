"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("order_cargo_manifests", {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER,
            },
            cargo_manifest_code: {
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
            cargo_manifest: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            attention: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            from: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            to: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            departure_date: {
                type: Sequelize.DATEONLY,
                allowNull: true,
            },
            via: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            name_of_carrier: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            etd: {
                type: Sequelize.DATEONLY,
                allowNull: true,
            },
            eta: {
                type: Sequelize.DATEONLY,
                allowNull: true,
            },
            reference: {
                type: Sequelize.STRING,
                allowNull: true,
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
        await queryInterface.dropTable("order_cargo_manifests")
    },
}
