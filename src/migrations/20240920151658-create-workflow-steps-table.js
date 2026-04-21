"use strict"
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("workflow_steps", {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER,
            },
            wf_step_code: {
                type: Sequelize.STRING,
                unique: true,
                primaryKey: true,
                allowNull: false,
            },
            wfc_code: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "workflow_conditions",
                    key: "wfc_code",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            action: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            description: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            next_step: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            top: {
                type: Sequelize.INTEGER,
                allowNull: false,
            },
            left: {
                type: Sequelize.INTEGER,
                allowNull: false,
            },
            next_step_i: {
                type: Sequelize.INTEGER,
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
        await queryInterface.dropTable("workflow_steps")
    },
}
