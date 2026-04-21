'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn("users", "departement_id", {
      type: Sequelize.STRING,
      allowNull: true,
      references: {
        model: "departements",
        key: "departement_id",
      },
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn("users", "departement_id")
  }
};
