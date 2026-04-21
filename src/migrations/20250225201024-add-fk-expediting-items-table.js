'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn("expediting_items", "packaging_code", {
      type: Sequelize.STRING,
      allowNull: false,
      references: {
        model: "expediting_packagings",
        key: "packaging_code",
      }
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn(
        "expediting_items",
        "packaging_code"
    )
  }
};