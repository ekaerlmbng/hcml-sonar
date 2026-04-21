'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('cat_emcr_item_plants', {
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

      plant: {
        type: Sequelize.STRING(255),
        allowNull: false,
        references: {
          model: 'plants',
          key: 'plant',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      profit_center: {
        type: Sequelize.STRING(255),
        allowNull: false,
        references: {
          model: 'profit_centers',
          key: 'code',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      pur_group: {
        type: Sequelize.STRING(255),
        allowNull: false,
        references: {
          model: 'purchasing_groups',
          key: 'purchasing_group',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      mrp_type: {
        type: Sequelize.STRING(255),
        allowNull: false,
        references: {
          model: 'mrp_types',
          key: 'mrp_type',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      reorder_point: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      max_stock:{
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      forecast_model: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      hitorical_period: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      lot_size:{
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      mrp_controller:{
        type: Sequelize.STRING(255),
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
    await queryInterface.dropTable('cat_emcr_item_plants');
  },
};
