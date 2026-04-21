'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable("expediting_recipients", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      expediting_number: {
        allowNull: false,
        type: Sequelize.STRING,
        references: {
          model: "expediting",
          key: "expediting_number",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      recipient: {
        allowNull: false,
        type: Sequelize.TEXT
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
    await queryInterface.dropTable("expediting_recipients")
  }
};