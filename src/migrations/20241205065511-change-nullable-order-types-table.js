'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.changeColumn('order_types', 'priority_type', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.changeColumn('order_types', 'order_type_description', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.changeColumn('order_types', 'priority_type', {
      type: Sequelize.STRING,
      allowNull: false,
    });
    await queryInterface.changeColumn('order_types', 'order_type_description', {
      type: Sequelize.STRING,
      allowNull: false,
    });
  }
};
