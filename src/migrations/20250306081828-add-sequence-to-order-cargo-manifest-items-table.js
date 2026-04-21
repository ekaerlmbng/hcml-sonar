"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn(
            "order_cargo_manifest_items",
            "sequence",
            {
                type: Sequelize.INTEGER,
                allowNull: true,
            }
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn(
            "order_cargo_manifest_items",
            "sequence"
        )
    },
}
