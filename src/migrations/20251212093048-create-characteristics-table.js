'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('characteristics', {
      id: {
        allowNull: false,
        autoIncrement: true,
        unique: true,
        type: Sequelize.INTEGER,
      },
      code: {
        type: Sequelize.STRING(255),
        allowNull: false,
        primaryKey: true,
      },
      characteristic: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      char_sap: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      single_or_multiple: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      created_by: {
        allowNull: false,
        type: Sequelize.STRING
      },
      updated_by: {
        allowNull: false,
        type: Sequelize.STRING
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('characteristics');
  },
};
