"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("sap_syncs", {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER,
            },
            sap_sync: {
                type: Sequelize.STRING,
                unique: true,
                primaryKey: true,
                allowNull: false,
            },
            sap_sync_name: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            function_type: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            function: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            last_sync_by: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "users",
                    key: "user_code",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            last_sync_at: {
                type: "timestamp",
                allowNull: false,
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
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
        await queryInterface.dropTable("sap_syncs")
    },
}
