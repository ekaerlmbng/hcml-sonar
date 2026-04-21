'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('emcrs', {
      id: {
        allowNull: false,
        autoIncrement: true,
        unique: true,
        type: Sequelize.INTEGER,
      },

      mcr_code: {
        type: Sequelize.STRING(255),
        allowNull: false,
        primaryKey: true,
      },

      mcr_number: {
        type: Sequelize.STRING(255),
        allowNull: true,
        unique: true,
      },

      subject: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      request_type:{
        type:Sequelize.STRING(255),
        allowNull: false,
      },

      request_for:{
        type:Sequelize.STRING(255),
        allowNull: false,
        references: {
          model: 'users',
          key: 'user_code',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      cc_person:{
        type:Sequelize.JSONB,
        allowNull: false,
      },

      departement:{
        type:Sequelize.STRING(255),
        allowNull: false,
      },

      release_date:{
        type:Sequelize.STRING(255),
        allowNull: true,
      },

      document: {
        type: Sequelize.JSONB,
        allowNull: false,
      },

      estimated_price_document: {
        type: Sequelize.JSONB,
        allowNull: false,
      },

      status: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      created_by: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      updated_by: {
        type: Sequelize.STRING(255),
        allowNull: false,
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
    await queryInterface.dropTable('emcrs');
  },
};
