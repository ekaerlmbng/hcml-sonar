'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn("eu_materials", "purchasing_group", {
      type: Sequelize.STRING,
      allowNull: true,
      references: {
        model: "purchasing_groups",
        key: "purchasing_group",
      },
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn("eu_materials", "purchasing_group")
  }
};
