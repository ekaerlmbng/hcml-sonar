'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    // Change the column type
    await queryInterface.changeColumn('expediting_recipients', 'recipient', {
      type: Sequelize.STRING,
      allowNull: false,
      references: {
        model: "users",
        key: "user_code",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.changeColumn('expediting_recipients', 'recipient', {
      type: Sequelize.TEXT,
      allowNull: false,
    });
  }
};