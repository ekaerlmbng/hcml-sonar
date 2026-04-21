'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("eu_materials", "condition", {
      type: Sequelize.STRING,
      allowNull: false,
    })
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.addColumn("eu_materials", "condition", {
      type: Sequelize.STRING,
      allowNull: false,
    })
  },
};
