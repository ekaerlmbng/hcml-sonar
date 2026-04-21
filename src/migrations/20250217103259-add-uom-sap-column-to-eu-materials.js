'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn("eu_materials", "uom_sap", {
        type: Sequelize.STRING,
        allowNull: true,
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn("eu_materials", "uom_sap")
  }
};
