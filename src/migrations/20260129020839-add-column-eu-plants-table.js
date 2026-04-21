'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await Promise.all([
      queryInterface.addColumn('eu_plants', 'profit_center', {
        type: Sequelize.STRING,
        allowNull: true,
        references: {
          model: 'profit_centers',
          key: 'code',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      }),

      queryInterface.addColumn('eu_plants', 'pur_group', {
        type: Sequelize.STRING,
        allowNull: true,
        references: {
          model: 'purchasing_groups',
          key: 'purchasing_group',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      }),

      queryInterface.addColumn('eu_plants', 'reorder_point', {
        type: Sequelize.STRING,
        allowNull: true,
      }),

      queryInterface.addColumn('eu_plants', 'max_stock', {
        type: Sequelize.INTEGER,
        allowNull: true,
      }),

      queryInterface.addColumn('eu_plants', 'forecast_model', {
        type: Sequelize.STRING,
        allowNull: true,
      }),

      queryInterface.addColumn('eu_plants', 'hitorical_period', {
        type: Sequelize.INTEGER,
        allowNull: true,
      }),

      queryInterface.addColumn('eu_plants', 'lot_size', {
        type: Sequelize.STRING,
        allowNull: true,
      }),

      queryInterface.addColumn('eu_plants', 'mrp_controller', {
        type: Sequelize.STRING,
        allowNull: true,
      }),
    ]);
  },

  async down (queryInterface, Sequelize) {
    await Promise.all([
      queryInterface.removeColumn('eu_plants', 'profit_center'),
      queryInterface.removeColumn('eu_plants', 'pur_group'),
      queryInterface.removeColumn('eu_plants', 'reorder_point'),
      queryInterface.removeColumn('eu_plants', 'max_stock'),
      queryInterface.removeColumn('eu_plants', 'forecast_model'),
      queryInterface.removeColumn('eu_plants', 'hitorical_period'),
      queryInterface.removeColumn('eu_plants', 'lot_size'),
      queryInterface.removeColumn('eu_plants', 'mrp_controller'),
    ]);
  }
};
