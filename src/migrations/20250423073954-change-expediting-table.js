'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.removeColumn("expediting", "coc_coo")
    await queryInterface.addColumn("expediting", "coc", {
      type: Sequelize.TEXT,
      allowNull: true,
    })

    await queryInterface.addColumn("expediting", "coo", {
      type: Sequelize.TEXT,
      allowNull: true,
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn("expediting", "coc")
    await queryInterface.removeColumn("expediting", "coo")
  }
};