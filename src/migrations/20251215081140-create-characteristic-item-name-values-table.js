'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('characteristic_item_name_values', {
      id: {
        allowNull: false,
        autoIncrement: true,
        unique: true,
        type: Sequelize.INTEGER,
      },
      cinv_code: {
        type: Sequelize.STRING(255),
        allowNull: false,
        primaryKey: true,
      },
      cin_code: {
        type: Sequelize.STRING(255),
        allowNull: false,
        references: {
          model: 'characteristic_item_names',
          key: 'code',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      characteristic_value: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      abbreviation: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      approved: {
        type: Sequelize.INTEGER, // int4
        allowNull: false,
        defaultValue: 0,
      },
      created_by: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      updated_by: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('characteristic_item_name_values');
  },
};
