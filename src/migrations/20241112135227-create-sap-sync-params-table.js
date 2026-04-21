"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("sap_sync_params", {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER,
            },
            sap_sync_param: {
                type: Sequelize.STRING,
                unique: true,
                primaryKey: true,
                allowNull: false,
            },
            sap_sync: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "sap_syncs",
                    key: "sap_sync",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            param_type: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            data_type: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            source_type: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            source: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            source_key: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            sap_ref: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            sap_key: {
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
        await queryInterface.dropTable("sap_sync_params")
    },
}
