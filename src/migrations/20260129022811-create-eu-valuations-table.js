'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('eu_valuations', {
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

      valuation_area: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: 'plants',
          key: 'plant',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      valuation_class: {
        type: Sequelize.STRING,
        allowNull: true,
        references: {
          model: 'valuation_classes',
          key: 'code',
        },
      },

      valuation_type: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      valuation_category: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      moving_price: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      stock_class: {
        type: Sequelize.STRING(255),
        allowNull: false,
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
    await queryInterface.dropTable('eu_valuations');
  }
};
