"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.changeColumn(
            "workflow_notifications",
            "mail_template_code",
            {
                type: Sequelize.STRING,
                allowNull: true,
            }
        )

        await queryInterface.changeColumn(
            "workflow_notifications",
            "notification_template_code",
            {
                type: Sequelize.STRING,
                allowNull: true,
            }
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.changeColumn(
            "workflow_notifications",
            "mail_template_code",
            {
                type: Sequelize.STRING,
                allowNull: false,
            }
        )

        await queryInterface.changeColumn(
            "workflow_notifications",
            "notification_template_code",
            {
                type: Sequelize.STRING,
                allowNull: false,
            }
        )
    },
}
