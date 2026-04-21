'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('emcr_items', 'catalogued_by', {
      type: Sequelize.STRING,
      allowNull: true,
      references:{
        model: 'users',
        key: 'user_code',
      }
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('emcr_items', 'catalogued_by')
  }
};
