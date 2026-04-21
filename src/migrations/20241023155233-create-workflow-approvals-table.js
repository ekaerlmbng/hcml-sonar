"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("workflow_approvals", {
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
            key: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            to: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            approve: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            revise: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            reject: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            approve_i: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            revise_i: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            reject_i: {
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
        await queryInterface.dropTable("workflow_approvals")
    },
}
