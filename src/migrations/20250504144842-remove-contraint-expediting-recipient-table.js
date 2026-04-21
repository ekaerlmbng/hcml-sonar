'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.removeConstraint("expediting_recipients", "expediting_recipients_recipient_fkey")
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.addConstraint("purchase_order_items", "recipient", {
      type: Sequelize.STRING,
      allowNull: true,
      references: {
        model: "purchasing_groups",
        key: "purchasing_group",
      },
    })
  }
};