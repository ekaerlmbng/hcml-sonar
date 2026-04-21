'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable("table_objects", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      table_object_code: {
        type: Sequelize.STRING,
        primaryKey: true,
        unique:true,
        allowNull: false,
      },
      object: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      attribute: {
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
    await queryInterface.dropTable("table_objects")
  }
};
