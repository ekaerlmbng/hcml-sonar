'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable("t_workflow_steps", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      t_workflow_number: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "t_workflows",
          key: "t_workflow_number",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      t_wf_step_code: {
        allowNull: false,
        primaryKey: true,
        unique:true,
        type: Sequelize.STRING,
      },
      wf_step_code: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      action: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      description: {
        allowNull: false,
        type: Sequelize.TEXT,
      },
      next_step: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      status: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      result: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      executed_by: {
        type: Sequelize.STRING,
        allowNull: true,
        references: {
          model: "users",
          key: "user_code",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      executed_at: {
        type: "timestamp",
        allowNull: true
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
    await queryInterface.dropTable("t_workflow_steps")
  }
};
