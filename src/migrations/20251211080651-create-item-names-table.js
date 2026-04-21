'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('item_names', {
      id: {
        allowNull: false,
        autoIncrement: true,
        unique: true,
        type: Sequelize.INTEGER,
      },
      client: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "clients",
          key: "code"
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT"
      },
      inc: {
        type: Sequelize.STRING,
        allowNull: false,
        primaryKey: true,
      },
      item_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      short_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      definition_eng: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      definition_ind: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      status: {
        type: Sequelize.STRING,
        allowNull: false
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
    await queryInterface.dropTable('item_names');
  }
};
