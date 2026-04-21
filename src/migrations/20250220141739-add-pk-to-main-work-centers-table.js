'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn("main_work_centers", "object_id", {
      type: Sequelize.STRING,
      allowNull: false,
      primaryKey:true,
      unique:true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn(
        "main_work_centers",
        "object_id"
    )
  }
};