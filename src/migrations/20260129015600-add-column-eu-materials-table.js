'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await Promise.all([
      queryInterface.addColumn('eu_materials', 'inc', {
        type: Sequelize.STRING,
        allowNull: true,
        references: {
          model: 'item_names',
          key: 'inc',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      }),

      queryInterface.addColumn('eu_materials', 'item_type', {
        type: Sequelize.STRING,
        allowNull: true,
      }),

      queryInterface.addColumn('eu_materials', 'old_material_number', {
        type: Sequelize.STRING,
        allowNull: true,
      }),

      queryInterface.addColumn('eu_materials', 'critical_consideration', {
        type: Sequelize.TEXT,
        allowNull: true,
      }),

      queryInterface.addColumn('eu_materials', 'safety_consideration', {
        type: Sequelize.TEXT,
        allowNull: true,
      }),

      queryInterface.addColumn('eu_materials', 'batch_management', {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: false,
      }),

      queryInterface.addColumn('eu_materials', 'industry_sector', {
        type: Sequelize.STRING,
        allowNull: true,
      }),

      queryInterface.addColumn('eu_materials', 'po_vertical', {
        type: Sequelize.TEXT,
        allowNull: true,
      }),

      queryInterface.addColumn('eu_materials', 'equipment', {
        type: Sequelize.JSONB,
        allowNull: true,
      }),

      queryInterface.addColumn('eu_materials', 'currency', {
        type: Sequelize.STRING(10),
        allowNull: true,
      }),

      queryInterface.addColumn('eu_materials', 'estimated_price', {
        type: Sequelize.STRING,
        allowNull: true,
      }),
    ]);
  },

  async down (queryInterface, Sequelize) {
    await Promise.all([
      queryInterface.removeColumn('eu_materials', 'inc'),
      queryInterface.removeColumn('eu_materials', 'item_type'),
      queryInterface.removeColumn('eu_materials', 'old_material_number'),
      queryInterface.removeColumn('eu_materials', 'critical_consideration'),
      queryInterface.removeColumn('eu_materials', 'safety_consideration'),
      queryInterface.removeColumn('eu_materials', 'batch_management'),
      queryInterface.removeColumn('eu_materials', 'industry_sector'),
      queryInterface.removeColumn('eu_materials', 'po_vertical'),
      queryInterface.removeColumn('eu_materials', 'equipment'),
      queryInterface.removeColumn('eu_materials', 'currency'),
      queryInterface.removeColumn('eu_materials', 'estimated_price'),
    ]);
  }
};
