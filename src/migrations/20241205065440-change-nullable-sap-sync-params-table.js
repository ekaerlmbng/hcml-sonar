'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.changeColumn('sap_sync_params', 'sap_ref', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.changeColumn('sap_sync_params', 'sap_key', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.changeColumn('sap_sync_params', 'sap_ref', {
      type: Sequelize.STRING,
      allowNull: false,
    });
    await queryInterface.changeColumn('sap_sync_params', 'sap_key', {
      type: Sequelize.STRING,
      allowNull: false,
    });
  }
};
