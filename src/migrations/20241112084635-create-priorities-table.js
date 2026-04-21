'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable("priorities", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      priority_type_priority: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING,
        unique: true,
      },
      priority_type: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "priority_types",
          key: "priority_type",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      priority: {
        type: Sequelize.STRING,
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
    await queryInterface.dropTable("priorities");
  }
};
