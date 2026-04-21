'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable("eu_locations", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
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
      plant_location: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "plant_locations",
          key: "plant_location",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      soh: {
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
    await queryInterface.dropTable("eu_locations")
  }
};
