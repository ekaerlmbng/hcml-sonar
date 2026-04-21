'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('characteristic_item_names', {
      id: {
        allowNull: false,
        autoIncrement: true,
        unique: true,
        type: Sequelize.INTEGER,
      },
      code: {
        type: Sequelize.STRING(255),
        allowNull: false,
        primaryKey: true,
      },
      sequence: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      sequence_shortdes: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      inc: {
        type: Sequelize.STRING(255),
        allowNull: false,
        references: {
          model: "item_names",
          key: "inc"
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT"
      },
      characteristic_code: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "characteristics",
          key: "code"
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT"
      },
      separator: {
        type: Sequelize.STRING(255),
        allowNull: false,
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
    await queryInterface.dropTable('characteristic_item_names');
  },
};
