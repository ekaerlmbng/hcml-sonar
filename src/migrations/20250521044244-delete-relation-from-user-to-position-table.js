'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.removeConstraint("users", "users_position_fkey")
    await queryInterface.dropTable("positions")
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.addConstraint("users", "position_id", {
      type: Sequelize.STRING,
      allowNull: true,
      references: {
        model: "positions",
        key: "position_code",
      },
    })
  }
};
