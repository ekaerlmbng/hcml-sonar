'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn("expediting", "delivery_order", {
      type: Sequelize.TEXT,
      allowNull: true,
    })
    await queryInterface.addColumn("expediting", "purchase_order", {
      type: Sequelize.TEXT,
      allowNull: true,
    })
    await queryInterface.addColumn("expediting", "coc_coo", {
      type: Sequelize.TEXT,
      allowNull: true,
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn("expediting", "delivery_order")
    await queryInterface.removeColumn("expediting", "purchase_order")
    await queryInterface.removeColumn("expediting", "coc_coo")
  }
};