'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn("eu_plants", "valuation_type", {
      type: Sequelize.STRING,
      allowNull: true,
    })

    await queryInterface.addColumn("eu_locations", "storage_bin", {
      type: Sequelize.STRING,
      allowNull: true,
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn("eu_plants", "valuation_type")
    await queryInterface.removeColumn("eu_locations", "storage_bin")
  }
};
