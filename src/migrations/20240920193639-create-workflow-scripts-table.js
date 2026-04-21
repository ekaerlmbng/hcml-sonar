"use strict"
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("workflow_scripts", {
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
            script_code: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "scripts",
                    key: "script_code",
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
        await queryInterface.dropTable("workflow_scripts")
    },
}
