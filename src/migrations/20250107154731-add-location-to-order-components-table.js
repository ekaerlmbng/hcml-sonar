"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn("order_components", "location", {
            type: Sequelize.STRING,
            allowNull: true,
        })

        await queryInterface.addConstraint("order_components", {
            fields: ["location"],
            type: "foreign key",
            name: "order_components_location_fkey",
            references: {
                table: "eu_locations",
                field: "eu_location_code",
            },
            onUpdate: "RESTRICT",
            onDelete: "RESTRICT",
        })
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeConstraint(
            "order_components",
            "order_components_location_fkey"
        )

        await queryInterface.removeColumn("order_components", "location")
    },
}
