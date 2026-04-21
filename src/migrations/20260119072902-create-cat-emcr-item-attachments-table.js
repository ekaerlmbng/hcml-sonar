'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('cat_emcr_item_attachments', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },

      mcr_item_code: {
        type: Sequelize.STRING(255),
        allowNull: false,
        references: {
          model: 'emcr_items',
          key: 'mcr_item_code',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      filepath: {
        type: Sequelize.STRING,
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
    await queryInterface.dropTable('cat_emcr_item_attachments');
  },
};
