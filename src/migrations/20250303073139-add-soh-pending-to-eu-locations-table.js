"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn("eu_locations", "soh_sap", {
            type: Sequelize.INTEGER,
            allowNull: false,
            defaultValue: 0,
        })

        await queryInterface.addColumn("eu_locations", "soh_pending", {
            type: Sequelize.INTEGER,
            allowNull: false,
            defaultValue: 0,
        })
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn("eu_locations", "soh_sap")
        await queryInterface.removeColumn("eu_locations", "soh_pending")
    },
}
