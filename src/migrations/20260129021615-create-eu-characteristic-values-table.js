'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('eu_characteristic_values', {
      id: {
        type: Sequelize.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      material_number: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: 'eu_materials',
          key: 'material_number',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      cin_code: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: 'characteristic_item_names',
          key: 'code',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      cinv_code: {
        type: Sequelize.STRING,
        allowNull: true,
        references: {
          model: 'characteristic_item_name_values',
          key: 'cinv_code',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      view: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      is_multiple: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: false,
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('eu_characteristic_values');
  }
};
