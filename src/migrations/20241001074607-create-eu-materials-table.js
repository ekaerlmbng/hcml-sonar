'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable("eu_materials", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      material_number: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING,
        unique: true,
      },
      material_type: {
        type: Sequelize.STRING,
        allowNull: true,
        references: {
          model: "material_types",
          key: "code",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      material_group: {
        type: Sequelize.STRING,
        allowNull: true,
        references: {
          model: "material_groups",
          key: "code",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      uom: {
        type: Sequelize.STRING,
        allowNull: true,
        references: {
          model: "uoms",
          key: "code",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      short_description: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      long_description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      source_type: {
        type: Sequelize.STRING,
        allowNull: true,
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
    await queryInterface.dropTable("eu_materials")
  }
};
