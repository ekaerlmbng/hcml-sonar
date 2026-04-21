'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.changeColumn("orders", "recipient", {
        type: Sequelize.TEXT,
        allowNull: true,
    })

    await queryInterface.changeColumn("order_cargo_manifests", "attention", {
        type: Sequelize.TEXT,
        allowNull: true,
    })
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
  }
};
