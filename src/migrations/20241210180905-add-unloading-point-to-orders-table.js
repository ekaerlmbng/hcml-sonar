"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.removeColumn("order_components", "unloading_point")

        await queryInterface.addColumn(
            "orders",
            "unloading_point",
            {
                type: Sequelize.STRING,
                allowNull: true,
            },
            {
                after: "status",
            }
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.addColumn(
            "order_components",
            "unloading_point",
            {
                type: Sequelize.STRING,
                allowNull: false,
            },
            {
                after: "material_number",
            }
        )

        await queryInterface.removeColumn("orders", "unloading_point")
    },
}
