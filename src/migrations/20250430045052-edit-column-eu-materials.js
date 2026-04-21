'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.removeColumn("eu_materials", "description")
    await queryInterface.removeColumn("eu_materials", "uom_excel")
    await queryInterface.removeConstraint("eu_materials", "eu_materials_uom_fkey")
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.addColumn("eu_materials", "description", {
      type: Sequelize.TEXT,
      allowNull: true,
    })
    await queryInterface.addColumn("eu_materials", "uom_excel", {
      type: Sequelize.STRING,
      allowNull: true,
    })

    await queryInterface.addConstraint("eu_materials", {
      uom: {
        type: Sequelize.STRING,
        allowNull: true,
        references: {
          model: "uoms",
          key: "code",
        },
        onUpdate: 'RESTRICT',
        onDelete: 'RESTRICT'
      }
    })

  }
};
