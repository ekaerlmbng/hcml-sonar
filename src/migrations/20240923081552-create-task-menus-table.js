"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("task_menus", {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER,
            },
            parent_id: {
                type: Sequelize.INTEGER,
                allowNull: true,
            },
            task_code: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "tasks",
                    key: "task_code",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            menu: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            icon: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            attribute: {
                type: Sequelize.TEXT,
                allowNull: false,
            },
            sequence: {
                type: Sequelize.INTEGER,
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
        await queryInterface.dropTable("task_menus")
    },
}
