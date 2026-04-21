'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable("purchase_order_items", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      po_item_code: {
        type: Sequelize.STRING,
        allowNull: false,
        primaryKey: true,
        unique:true
      },
      po_number: {
        allowNull: false,
        type: Sequelize.STRING,
        references: {
          model: "purchase_orders",
          key: "po_number",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      item_number: {
        allowNull: false,
        type: Sequelize.INTEGER,
      },
      material_number: {
        allowNull: false,
        type: Sequelize.STRING,
        references: {
          model: "eu_materials",
          key: "material_number",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      short_text: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      outline_aggrement: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      order_quantity: {
        allowNull: false,
        type: Sequelize.INTEGER,
      },
      order_unit: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      delivery_date: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      storage_location: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      net_order_value: {
        allowNull: false,
        type: Sequelize.DOUBLE,
      },
      still_to_be_delivered_qty: {
        allowNull: false,
        type: Sequelize.INTEGER,
      },
      still_to_be_delivered_price: {
        allowNull: false,
        type: Sequelize.DOUBLE,
      },
      pr_number: {
        allowNull: false,
        type: Sequelize.STRING,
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
    await queryInterface.dropTable("purchase_order_items")
  }
};
