'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await Promise.all([
            queryInterface.addColumn('eu_manufacturers', 'manufacture_part_number', {
                type: Sequelize.STRING,
                allowNull: true,
            }),
            queryInterface.addColumn('eu_manufacturers', 'valid_from', {
                type: Sequelize.STRING,
                allowNull: true,
            }),
            queryInterface.addColumn('eu_manufacturers', 'valid_to', {
                type: Sequelize.STRING,
                allowNull: true,
            })
        ]);
    },

    async down(queryInterface, Sequelize) {
      await Promise.all([
          queryInterface.removeColumn('eu_manufacturers', 'manufacture_part_number'),
          queryInterface.removeColumn('eu_manufacturers', 'valid_from'),
          queryInterface.removeColumn('eu_manufacturers', 'valid_to')
      ]);
    }
};
