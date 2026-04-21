"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.changeColumn(
            "order_cargo_manifest_items",
            "sequence",
            {
                type: Sequelize.TEXT,
                allowNull: true,
            }
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.changeColumn(
            "order_cargo_manifest_items",
            "sequence",
            {
                type: Sequelize.INTEGER,
                allowNull: true,
            }
        )
    },
}
