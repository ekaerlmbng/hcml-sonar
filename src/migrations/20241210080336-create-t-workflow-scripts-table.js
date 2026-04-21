'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable("t_workflow_scripts", {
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
      script_code: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "scripts",
          key: "script_code",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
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
    await queryInterface.dropTable("t_workflow_scripts")
  }
};
