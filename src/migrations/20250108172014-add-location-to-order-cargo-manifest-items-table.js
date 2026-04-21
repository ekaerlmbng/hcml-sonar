"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn(
            "order_cargo_manifest_items",
            "location",
            {
                type: Sequelize.STRING,
                allowNull: true,
            }
        )

        await queryInterface.addConstraint("order_cargo_manifest_items", {
            fields: ["location"],
            type: "foreign key",
            name: "order_cargo_manifest_items_location_fkey",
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
            "order_cargo_manifest_items",
            "order_cargo_manifest_items_location_fkey"
        )

        await queryInterface.removeColumn(
            "order_cargo_manifest_items",
            "location"
        )
    },
}
