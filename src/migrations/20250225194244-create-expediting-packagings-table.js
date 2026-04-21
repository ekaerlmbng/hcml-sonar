'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable("expediting_packagings", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      packaging_code: {
        type: Sequelize.STRING,
        allowNull: false,
        primaryKey: true,
        unique:true
      },
      description: {
        allowNull: false,
        type: Sequelize.STRING
      },
      width: {
        allowNull: false,
        type: Sequelize.DOUBLE,
      },
      length: {
        allowNull: false,
        type: Sequelize.DOUBLE,
      },
      height: {
        allowNull: false,
        type: Sequelize.DOUBLE,
      },
      material_type: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      packaging_photo: {
        allowNull: false,
        type: Sequelize.TEXT,
      },
      msds_photo: {
        allowNull: true,
        type: Sequelize.TEXT,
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
    await queryInterface.dropTable("expediting_packagings")
  }
};