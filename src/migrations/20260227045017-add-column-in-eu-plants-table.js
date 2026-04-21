'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('eu_plants', 'planned_delivery', {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.addColumn('eu_plants', 'gr_time', {
      type: Sequelize.STRING,
      allowNull: true,
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('eu_plants', 'planned_delivery')
    await queryInterface.removeColumn('eu_plants', 'gr_time')

  }
};
