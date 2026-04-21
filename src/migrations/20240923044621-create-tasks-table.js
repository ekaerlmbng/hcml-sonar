'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable("tasks", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      task_code: {
        type: Sequelize.STRING,
        primaryKey: true,
        unique:true,
        allowNull: false,
      },
      task: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      description: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      source_type: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      source: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      view_target: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      view_url: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      process_target: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      process_url: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      duration: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      created_by: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "users",
          key: "user_code",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      updated_by: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "users",
          key: "user_code",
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
    await queryInterface.dropTable("tasks")
  }
};
