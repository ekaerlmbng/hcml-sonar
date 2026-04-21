"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addConstraint("eu_locations", {
            fields: ["material_number", "plant_location"],
            type: "unique",
            name: "unique_material_location_constraint",
        })
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeConstraint(
            "eu_locations",
            "unique_material_location_constraint"
        )
    },
}
