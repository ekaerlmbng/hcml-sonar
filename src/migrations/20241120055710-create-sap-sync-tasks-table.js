'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable("sap_sync_tasks", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      sap_sync: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "sap_syncs",
          key: "sap_sync",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      connection_code: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "sap_connections",
          key: "connection_code",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      key: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      requested_by: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "users",
          key: "user_code",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      requested_at: {
        type: "timestamp",
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      executed_at: {
        type: "timestamp",
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      done_at: {
        type: "timestamp",
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable("sap_sync_tasks")
  }
};
