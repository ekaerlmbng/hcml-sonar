'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('cat_emcr_item_valuations', {
      id: {
        allowNull: false,
        autoIncrement: true,
        unique: true,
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

      valuation_area: {
        type: Sequelize.STRING(255),
        allowNull: false,
        references: {
          model: 'plants',
          key: 'plant',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      valuation_class: {
        type: Sequelize.STRING(255),
        allowNull: false,
        references: {
          model: 'valuation_classes',
          key: 'code',
        },
      },

      valuation_type: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      valuation_category: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      moving_price: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      stock_class: {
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
    await queryInterface.dropTable('cat_emcr_item_valuations');
  },
};
