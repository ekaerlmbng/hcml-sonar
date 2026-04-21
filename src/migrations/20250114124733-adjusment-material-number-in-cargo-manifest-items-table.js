"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.changeColumn(
            "order_cargo_manifest_items",
            "material_number",
            {
                type: Sequelize.STRING,
                allowNull: true,
            }
        )

        await queryInterface.addColumn(
            "order_cargo_manifest_items",
            "description",
            {
                type: Sequelize.STRING,
                allowNull: true,
            }
        )

        await queryInterface.addColumn("order_cargo_manifest_items", "uom", {
            type: Sequelize.STRING,
            allowNull: true,
        })

        await queryInterface.addColumn(
            "order_cargo_manifest_items",
            "condition",
            {
                type: Sequelize.STRING,
                allowNull: true,
            }
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.changeColumn(
            "order_cargo_manifest_items",
            "material_number",
            {
                type: Sequelize.STRING,
                allowNull: false,
            }
        )

        await queryInterface.removeColumn(
            "order_cargo_manifest_items",
            "description"
        )

        await queryInterface.removeColumn("order_cargo_manifest_items", "uom")

        await queryInterface.removeColumn(
            "order_cargo_manifest_items",
            "condition"
        )
    },
}
