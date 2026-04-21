'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.changeColumn("expediting", "sim", {
      type: Sequelize.TEXT,
      allowNull: true,
    })

    await queryInterface.changeColumn("expediting", "stnk", {
      type: Sequelize.TEXT,
      allowNull: true,
    })

    await queryInterface.changeColumn("expediting", "keur", {
      type: Sequelize.TEXT,
      allowNull: true,
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.changeColumn("expediting", "sim", {
      type: Sequelize.STRING,
      allowNull: true,
    })

    await queryInterface.changeColumn("expediting", "stnk", {
      type: Sequelize.STRING,
      allowNull: true,
    })

    await queryInterface.changeColumn("expediting", "keur", {
      type: Sequelize.STRING,
      allowNull: true,
    })
  }
};
