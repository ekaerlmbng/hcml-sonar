'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn("func_locations", "objid_work_center", {
      type: Sequelize.STRING,
      allowNull: false,
      references: {
        model: "main_work_centers",
        key: "object_id",
      }
    })
    await queryInterface.addColumn("func_locations", "plngrp_plant", {
      type: Sequelize.STRING,
      allowNull: false,
      references: {
        model: "planner_groups",
        key: "plngrp_plant",
      }
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn(
        "func_locations",
        "objid_work_center"
    )
    await queryInterface.removeColumn(
        "func_locations",
        "plngrp_plant"
    )
  }
};