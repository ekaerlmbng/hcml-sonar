"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.removeColumn("users", "company_code")
        await queryInterface.renameColumn("users", "image", "user_image")
        await queryInterface.addColumn("users", "supervisor", {
            type: Sequelize.STRING,
            allowNull: true,
        })
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn("users", "supervisor")
        await queryInterface.renameColumn("users", "user_image", "image")
        await queryInterface.addColumn("users", "company_code", {
            type: Sequelize.STRING,
            allowNull: false,
        })
    },
}
