'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addConstraint('eu_manufacturers', {
      fields: ['manufacture_code'],
      type: 'foreign key',
      name: 'fk_eu_manufactures_manufacture_code',
      references: {
        table: 'manufactures',
        field: 'manufacture_code'
      },
      onDelete: 'cascade',
      onUpdate: 'cascade'
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeConstraint('eu_manufacturers', 'fk_eu_manufactures_manufacture_code');
  }
};
