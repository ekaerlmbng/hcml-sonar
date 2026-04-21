'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable("expediting_supporting_docs", {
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
      delivery_order: {
        allowNull: true,
        type: Sequelize.TEXT
      },
      purchase_order: {
        allowNull: false,
        type: Sequelize.TEXT
      },
      coc_coo: {
        allowNull: true,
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
    await queryInterface.dropTable("expediting_supporting_docs")
  }
};