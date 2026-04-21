'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("eu_locations", "eu_location_code", {
      type: Sequelize.STRING,
      allowNull: false,
      primaryKey: true,
      unique:true
    })
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("eu_locations", "eu_location_code")
  },
};
