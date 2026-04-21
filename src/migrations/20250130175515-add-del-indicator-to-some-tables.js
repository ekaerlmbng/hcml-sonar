"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn("orders", "del_indicator", {
            type: Sequelize.STRING,
            allowNull: true,
        })

        await queryInterface.addColumn("order_components", "del_indicator", {
            type: Sequelize.STRING,
            allowNull: true,
        })

        await queryInterface.addColumn("order_operations", "del_indicator", {
            type: Sequelize.STRING,
            allowNull: true,
        })

        await queryInterface.addColumn(
            "order_settlement_rules",
            "del_indicator",
            {
                type: Sequelize.STRING,
                allowNull: true,
            }
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn("order_components", "del_indicator")

        await queryInterface.removeColumn("order_operations", "del_indicator")

        await queryInterface.removeColumn(
            "order_settlement_rules",
            "del_indicator"
        )
    },
}
