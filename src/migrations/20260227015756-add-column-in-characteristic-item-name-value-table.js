'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('characteristic_item_name_values', 'characteristic_code', {
            type: Sequelize.STRING,
            allowNull: false,
            references: {
                model: 'characteristics',
                key: 'code',
            },
            onUpdate: 'CASCADE',
            onDelete: 'RESTRICT',
        })
        await queryInterface.changeColumn(
            'characteristic_item_name_values',
            'cin_code',
            {
                type: Sequelize.STRING,
                allowNull: true,
                references: {
                    model: 'characteristic_item_names',
                    key: 'code',
                },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT',
            }
        );
    },

    async down(queryInterface, Sequelize) {
      await queryInterface.removeColumn('characteristic_item_name_values', 'characteristic_code')
      await queryInterface.changeColumn(
          'characteristic_item_name_values',
          'cin_code',
          {
            type: Sequelize.STRING,
            allowNull: false,
            references: {
              model: 'characterstics',
              key: 'code',
            },
            onUpdate: 'CASCADE',
            onDelete: 'RESTRICT',
          }
      );
    }
};
