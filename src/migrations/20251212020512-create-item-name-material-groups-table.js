'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('item_name_material_groups', {
      id: {
        allowNull: false,
        autoIncrement: true,
        unique: true,
        type: Sequelize.INTEGER,
      },
      inc: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "item_names",
          key: "inc"
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT"
      },
      material_group: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "material_groups",
          key: "code"
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT"
      },
      created_by: {
        allowNull: false,
        type: Sequelize.STRING
      },
      updated_by: {
        allowNull: false,
        type: Sequelize.STRING
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn("NOW")
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn("NOW")
      }
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('item_name_material_groups');
  }
};
