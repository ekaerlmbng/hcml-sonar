'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable("expediting", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      expediting_number: {
        type: Sequelize.STRING,
        allowNull: false,
        primaryKey: true,
        unique:true
      },
      departure_date: {
        allowNull: false,
        type: Sequelize.DATE
      },
      arrival_date: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      weight: {
        allowNull: false,
        type: Sequelize.DOUBLE
      },
      length: {
        allowNull: false,
        type: Sequelize.DOUBLE,
      },
      width: {
        allowNull: false,
        type: Sequelize.DOUBLE,
      },
      height: {
        allowNull: false,
        type: Sequelize.DOUBLE,
      },
      delivery_method: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      material_type: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      supplier_phone: {
        allowNull: false,
        type: Sequelize.FLOAT,
      },
      status: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      approval_level: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      incoterms: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      created_by: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "users",
          key: "user_code",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      updated_by: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "users",
          key: "user_code",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      created_at: {
        type: "timestamp",
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updated_at: {
        type: "timestamp",
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
        onUpdate: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable("expediting")
  }
};
