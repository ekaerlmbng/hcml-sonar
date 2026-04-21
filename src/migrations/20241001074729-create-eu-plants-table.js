'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable("eu_plants", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      eu_plant_code: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING,
        unique: true,
      },
      material_number: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "eu_materials",
          key: "material_number",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      plant: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "plants",
          key: "plant",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      safety_stock: {
        allowNull: false,
        type: Sequelize.INTEGER,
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
    await queryInterface.dropTable("eu_plants")
  }
};
