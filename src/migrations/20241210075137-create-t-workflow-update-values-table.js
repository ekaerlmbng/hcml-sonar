'use strict';

const {sequelize} = require("../config/database");
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable("t_workflow_update_values", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      t_wf_step_code: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "t_workflow_steps",
          key: "t_wf_step_code",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      table_object_code: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "table_objects",
          key: "table_object_code",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      key: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      column: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      value: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      created_at: {
        type: "timestamp",
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updated_at: {
        type: "timestamp",
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
        onUpdate: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable("t_workflow_update_values")
  }
};
