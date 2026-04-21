"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn(
            "order_components",
            "order_component_code",
            {
                allowNull: false,
                primaryKey: true,
                type: Sequelize.STRING,
                unique: true,
            },
            {
                after: "id",
            }
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn(
            "order_components",
            "order_component_code"
        )
    },
}
