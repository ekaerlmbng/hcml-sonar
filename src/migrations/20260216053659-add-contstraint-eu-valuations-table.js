'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addConstraint('eu_valuations', {
      fields: ['material_number', 'valuation_area'],
      type: 'unique',
      name: 'eu_valuations_material_valuation_unique'
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeConstraint('eu_valuations', 'eu_valuations_material_valuation_unique');
  }
};
