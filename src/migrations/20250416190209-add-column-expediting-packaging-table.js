'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn("expediting_packagings", "volume", {
      type: Sequelize.INTEGER,
      allowNull: true,
    })

    await queryInterface.addColumn("expediting_packagings", "weight", {
      type: Sequelize.INTEGER,
      allowNull: true,
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn("expediting_packagings", "volume")
    await queryInterface.removeColumn("expediting_packagings", "weight")
  }
};
