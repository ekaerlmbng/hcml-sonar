'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn("func_locations", "cost_center", {
      type: Sequelize.STRING,
      allowNull: true,
      references: {
        model: "cost_centers",
        key: "cost_center",
      },
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn("func_locations", "cost_center")
  }
};
