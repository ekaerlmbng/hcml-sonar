'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.removeColumn("purchase_order_item_schedules", "po_number")
    await queryInterface.removeColumn("purchase_order_item_schedules", "item_number")
    await queryInterface.addColumn("purchase_order_item_schedules", "po_item_code", {
      type: Sequelize.STRING,
      allowNull: true,
      references: {
        model: "purchase_order_items",
        key: "po_item_code",
      },
      onUpdate: "RESTRICT",
      onDelete: "RESTRICT",
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn("purchase_order_item_schedules", "po_item_code")
    await queryInterface.addColumn("purchase_order_item_schedules", "po_number", {
      type: Sequelize.STRING,
      allowNull: false,
      references: {
        model: "purchase_orders",
        key: "po_number",
      },
      onUpdate: "RESTRICT",
      onDelete: "RESTRICT",
    })
    await queryInterface.addColumn("purchase_order_item_schedules", "item_number", {
      type: Sequelize.INTEGER,
      allowNull: false,
    })
  }
};
