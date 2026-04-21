'use strict';

const {DataTypes} = require("sequelize");
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('emcr_items', {
      id: {
        allowNull: false,
        autoIncrement: true,
        unique: true,
        type: Sequelize.INTEGER,
      },

      mcr_code: {
        type: Sequelize.STRING(255),
        allowNull: false,
        references: {
          model: 'emcrs',
          key: 'mcr_code',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      mcr_item_code: {
        type: Sequelize.STRING(255),
        allowNull: false,
        primaryKey: true,
      },

      stock_class: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      request_objective:{
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      material_number: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      item_type: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      uom: {
        type: Sequelize.STRING(255),
        allowNull: false,
        references: {
          model: 'uoms',
          key: 'code',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      currency: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      estimated_price: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      source_estimated_price: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      attachment: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      specification: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      critical_consideration:{
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      safety_consideration:{
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      inc:{
        type: Sequelize.STRING(255),
        allowNull: false,
        references: {
          model: 'item_names',
          key: 'inc',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      equipment:{
        type: Sequelize.JSONB,
        allowNull: true,
      },

      photo:{
        type: Sequelize.JSONB,
        allowNull: false,
      },

      notes: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      inspection_needed: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      mrp_assessment: {
        type: DataTypes.JSONB,
        allowNull: false,
      },

      /* =========================
         CATALOG FIELDS
      ========================= */

      cat_inc: {
        type: Sequelize.STRING(255),
        allowNull: false,
        references: {
          model: 'item_names',
          key: 'inc',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      cat_item_type: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      cat_uom: {
        type: Sequelize.STRING(255),
        allowNull: false,
        references: {
          model: 'uoms',
          key: 'code',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      cat_material_type: {
        type: Sequelize.STRING(255),
        allowNull: true,
        references: {
          model: 'material_types',
          key: 'code',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      cat_material_group: {
        type: Sequelize.STRING(255),
        allowNull: true,
        references: {
          model: 'material_groups',
          key: 'code',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      cat_old_material_number: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      cat_ext_material_group: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      cat_notes: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      cat_critical_consideration:{
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      cat_safety_consideration:{
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      cat_batch_management:{
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      cat_industry_sector:{
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      cat_short_description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      cat_po_vertical: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      cat_po_horizontal: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      cat_equipment:{
        type: Sequelize.JSONB,
        allowNull: true,
      },

      cat_currency: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      cat_estimated_price: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      status: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      catalouger_at: {
        type: Sequelize.DATE,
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
    await queryInterface.dropTable('emcr_items');
  },
};
