"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("sap_connections", {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER,
            },
            connection_code: {
                type: Sequelize.STRING,
                unique: true,
                primaryKey: true,
                allowNull: false,
            },
            description: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            ashost: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            sysnr: {
                type: Sequelize.INTEGER,
                allowNull: false,
            },
            client: {
                type: Sequelize.INTEGER,
                allowNull: false,
            },
            username: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            password: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            saprouter: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            default: {
                type: Sequelize.INTEGER,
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
        await queryInterface.dropTable("sap_connections")
    },
}
