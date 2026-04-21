'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('cat_emcr_item_plants', 'planned_delivery', {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.addColumn('cat_emcr_item_plants', 'gr_time', {
      type: Sequelize.STRING,
      allowNull: true,
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('cat_emcr_item_plants', 'planned_delivery')
    await queryInterface.removeColumn('cat_emcr_item_plants', 'gr_time')

  }
};
