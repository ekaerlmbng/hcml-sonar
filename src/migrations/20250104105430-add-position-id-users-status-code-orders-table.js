'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn("users", "position_id", {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.addColumn("orders", "status_code", {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.addColumn("orders", "approval_level", {
      type: Sequelize.STRING,
      allowNull: true,
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn("users", "position_id")
    await queryInterface.removeColumn("orders", "status_code")
    await queryInterface.removeColumn("orders", "approval_level")
  }
};
