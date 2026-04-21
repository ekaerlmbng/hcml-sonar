'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn("eu_materials", "category", {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.addColumn("eu_materials", "description", {
      type: Sequelize.TEXT,
      allowNull: true,
    })
    await queryInterface.addColumn("eu_materials", "uom_excel", {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.addColumn("eu_materials", "purchase_order", {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.addColumn("eu_materials", "vendor", {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.addColumn("eu_materials", "manufacture", {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.addColumn("eu_materials", "part_number", {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.addColumn("eu_materials", "delivery_order", {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.addColumn("eu_materials", "cargo_manifest", {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.addColumn("eu_materials", "date", {
      type: Sequelize.DATE,
      allowNull: true,
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn("eu_materials", "category")
    await queryInterface.removeColumn("eu_materials", "description")
    await queryInterface.removeColumn("eu_materials", "uom_excel")
    await queryInterface.removeColumn("eu_materials", "purchase_order")
    await queryInterface.removeColumn("eu_materials", "vendor")
    await queryInterface.removeColumn("eu_materials", "manufacture")
    await queryInterface.removeColumn("eu_materials", "part_number")
    await queryInterface.removeColumn("eu_materials", "delivery_order")
    await queryInterface.removeColumn("eu_materials", "cargo_manifest")
    await queryInterface.removeColumn("eu_materials", "date")
  }
};
