'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert('roles', [{
      role_code: 'administrator',
      role_name: 'Administrator',
      created_by: '123456',
      updated_by: '123456',
    },{
      role_code: 'default',
      role_name: 'Default',
      created_by: '123456',
      updated_by: '123456',
    }], {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('roles', null, {});
  }
};
