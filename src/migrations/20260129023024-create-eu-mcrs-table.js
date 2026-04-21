'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('eu_mcrs', {
      id: {
        type: Sequelize.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      material_number: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: 'eu_materials',
          key: 'material_number',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      mcr_number: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: 'emcrs',
          key: 'mcr_number',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('eu_mcrs');
  }
};
