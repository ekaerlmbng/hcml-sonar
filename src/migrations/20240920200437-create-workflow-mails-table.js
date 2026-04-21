"use strict"
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("workflow_mails", {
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
            key: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            to: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            createdAt: {
                allowNull: false,
                type: Sequelize.DATE,
            },
            updatedAt: {
                allowNull: false,
                type: Sequelize.DATE,
            },
        })
    },
    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable("workflow_mails")
    },
}
