"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.changeColumn(
            "order_components",
            "reservation_number",
            {
                type: Sequelize.STRING,
                allowNull: true,
            }
        )
        await queryInterface.changeColumn(
            "order_components",
            "activity_number",
            {
                type: Sequelize.STRING,
                allowNull: true,
            }
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.changeColumn(
            "order_components",
            "reservation_number",
            {
                type: Sequelize.STRING,
                allowNull: false,
            }
        )
        await queryInterface.changeColumn(
            "order_components",
            "activity_number",
            {
                type: Sequelize.STRING,
                allowNull: false,
            }
        )
    },
}
