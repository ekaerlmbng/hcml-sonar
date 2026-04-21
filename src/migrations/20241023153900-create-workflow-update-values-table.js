"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("workflow_update_values", {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER,
            },
            wf_step_code: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "workflow_steps",
                    key: "wf_step_code",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            table_object_code: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "table_objects",
                    key: "table_object_code",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            key: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            column: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            value: {
                type: Sequelize.TEXT,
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
        await queryInterface.dropTable("workflow_update_values")
    },
}
