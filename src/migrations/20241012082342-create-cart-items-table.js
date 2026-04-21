'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable("cart_items", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      cart_code: {
        allowNull: false,
        type: Sequelize.STRING,
        references: {
          model: "carts",
          key: "cart_code",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      material_number: {
        allowNull: false,
        type: Sequelize.STRING,
        references: {
          model: "eu_materials",
          key: "material_number",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      quantity: {
        type: Sequelize.INTEGER,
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
    await queryInterface.dropTable("cart_items")
  }
};
