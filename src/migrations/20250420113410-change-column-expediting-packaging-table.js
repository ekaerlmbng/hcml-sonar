'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.changeColumn("expediting_packagings", "volume", {
      type: Sequelize.FLOAT,
      allowNull: false,
    })

    await queryInterface.changeColumn("expediting_packagings", "weight", {
      type: Sequelize.FLOAT,
      allowNull: false,
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.changeColumn("expediting_packagings", "volume", {
      type: Sequelize.INTEGER,
      allowNull: true,
    })

    await queryInterface.changeColumn("expediting_packagings", "weight", {
      type: Sequelize.INTEGER,
      allowNull: true,
    })
  }
};