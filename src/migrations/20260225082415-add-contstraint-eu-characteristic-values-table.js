'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addConstraint('eu_characteristic_values', {
      fields: ['material_number', 'cin_code', 'cinv_code'],
      type: 'unique',
      name: 'eu_characteristic_values_material_characteristic_unique'
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeConstraint('eu_characteristic_values', 'eu_characteristic_values_material_characteristic_unique');
  }
};
