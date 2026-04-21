"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn("positions", "position_code", {
            type: Sequelize.STRING,
            allowNull: false,
            primaryKey: true,
            unique: true,
        })

        await queryInterface.addConstraint("users", {
            fields: ["position_id"],
            type: "foreign key",
            name: "users_position_fkey",
            references: {
                table: "positions",
                field: "position_code",
            },
            onUpdate: "RESTRICT",
            onDelete: "RESTRICT",
        })
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn("positions", "position_code")

        await queryInterface.removeConstraint("users", "users_position_fkey")
    },
}
