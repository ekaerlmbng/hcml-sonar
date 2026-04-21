"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn("equipments", "func_loc", {
            type: Sequelize.STRING,
            allowNull: true,
            references: {
                model: "func_locations",
                key: "func_loc",
            },
        })
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn("equipments", "func_loc")
    },
}
