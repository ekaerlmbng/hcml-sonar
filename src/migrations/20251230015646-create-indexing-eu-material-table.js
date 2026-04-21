'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addIndex(
        'eu_materials',
        ['material_type', 'material_group', 'uom'],
        {
          name: 'idx_eu_materials_type_group_uom',
        }
    );
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeIndex(
        'eu_material',
        'idx_eu_materials_type_group_uom'
    );
  }
};
