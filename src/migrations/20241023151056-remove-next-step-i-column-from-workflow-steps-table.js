"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.removeColumn("workflow_steps", "next_step_i")
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.addColumn("workflow_steps", "next_step_i", {
            type: Sequelize.INTEGER,
            allowNull: false,
        })
    },
}
