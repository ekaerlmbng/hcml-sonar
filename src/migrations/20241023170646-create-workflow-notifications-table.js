"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("workflow_notifications", {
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
            mail_template_code: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "mail_templates",
                    key: "mail_template_code",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            notification_template_code: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "notification_templates",
                    key: "notification_template_code",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            send_wa: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            key: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            to: {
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
        await queryInterface.dropTable("workflow_notifications")
    },
}
