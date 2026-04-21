'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('cat_emcr_item_manufacturers', {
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
        onDelete: 'RESTRICT', // 🔒 sesuai request
      },

      manufacture: {
        type: Sequelize.STRING(255),
        allowNull: false,
        references: {
          model: 'manufactures',
          key: 'manufacture_code',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      manufacture_ref: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      manufacture_part_number: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      mpn_number: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      spn: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      valid_from: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      valid_to: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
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
    await queryInterface.dropTable('cat_emcr_item_manufacturers');
  },
};
