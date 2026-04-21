'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.removeColumn("purchase_order_items", "purchasing_group")
    await queryInterface.addColumn("purchase_orders", "purchasing_group", {
      type: Sequelize.STRING,
      allowNull: true,
      references: {
        model: "purchasing_groups",
        key: "purchasing_group",
      },
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.addColumn("purchase_orders", "purchasing_group", {
      type: Sequelize.STRING,
      allowNull: true,
      references: {
        model: "purchasing_groups",
        key: "purchasing_group",
      },
    })
    await queryInterface.removeColumn("purchase_order_items", "purchasing_group")
  }
};