"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("sap_sync_param_mappings", {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER,
            },
            sap_sync_param: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "sap_sync_params",
                    key: "sap_sync_param",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            data_type: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            source_column: {
                type: Sequelize.STRING,
                allowNull: false
            },
            sap_column: {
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
        await queryInterface.dropTable("sap_sync_param_mappings")
    },
}
