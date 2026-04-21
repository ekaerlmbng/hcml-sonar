'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable("mail_cronjobs", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      mail_template_code: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "mail_templates",
          key: "mail_template_code",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      source: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      to: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      status: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      message: {
        type: Sequelize.STRING,
        allowNull: true,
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
    await queryInterface.dropTable("mail_cronjobs")
  }
};
