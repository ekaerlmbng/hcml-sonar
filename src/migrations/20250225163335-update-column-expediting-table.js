'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn("expediting", "representative_name", {
      type: Sequelize.STRING,
      allowNull: false,
    })
    await queryInterface.addColumn("expediting", "representative_phone", {
      type: Sequelize.STRING,
      allowNull: false,
    })
    await queryInterface.addColumn("expediting", "destination", {
      type: Sequelize.STRING,
      allowNull: false,
    })
    await queryInterface.addColumn("expediting", "driver_name", {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.addColumn("expediting", "driver_phone", {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.addColumn("expediting", "police_number", {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.addColumn("expediting", "sim", {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.addColumn("expediting", "stnk", {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.addColumn("expediting", "keur", {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.addColumn("expediting", "resi_number", {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.addColumn("expediting", "other_method", {
      type: Sequelize.STRING,
      allowNull: true,
    })
    await queryInterface.removeColumn("expediting", "weight")
    await queryInterface.removeColumn("expediting", "length")
    await queryInterface.removeColumn("expediting", "width")
    await queryInterface.removeColumn("expediting", "height")
    await queryInterface.removeColumn("expediting", "material_type")
    await queryInterface.removeColumn("expediting", "supplier_phone")
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn("expediting", "representative_name")
    await queryInterface.removeColumn("expediting", "representative_phone")
    await queryInterface.removeColumn("expediting", "destination", )
    await queryInterface.removeColumn("expediting", "driver_name")
    await queryInterface.removeColumn("expediting", "driver_phone")
    await queryInterface.removeColumn("expediting", "police_number")
    await queryInterface.removeColumn("expediting", "sim")
    await queryInterface.removeColumn("expediting", "stnk")
    await queryInterface.removeColumn("expediting", "keur")
    await queryInterface.removeColumn("expediting", "resi_number")
    await queryInterface.removeColumn("expediting", "other_method")

    await queryInterface.addColumn("expediting", "weight",{
      allowNull: false,
      type: Sequelize.DOUBLE,
    })
    await queryInterface.addColumn("expediting", "length",{
      allowNull: false,
      type: Sequelize.DOUBLE,
    })
    await queryInterface.addColumn("expediting", "width",{
      allowNull: false,
      type: Sequelize.DOUBLE,
    })
    await queryInterface.addColumn("expediting", "height",{
      allowNull: false,
      type: Sequelize.DOUBLE,
    })
    await queryInterface.addColumn("expediting", "material_type",{
      allowNull: false,
      type: Sequelize.STRING,
      references: {
        model: "material_types",
        key: "code",
      },
    })
    await queryInterface.addColumn("expediting", "supplier_phone",{
      allowNull: false,
      type: Sequelize.FLOAT,
    })
  }
};