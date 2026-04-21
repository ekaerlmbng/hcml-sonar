'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {

    await queryInterface.bulkInsert('general_settings', [{
      code: 'maximum-file',
      description: 'Maximum File',
      data: JSON.stringify({
        'file_size':0
      }),
      created_by: '123456',
      updated_by: '123456',
    },{
      code: 'mail-configuration',
      description: 'Mail Configuration',
      data: JSON.stringify({
        'driver':'',
        'host':'',
        'port':'',
        'from_address':'',
        'from_name':'',
        'to':'',
        'encryption':'',
        'username':'',
        'password':'',
        'sendmail':''
      }),
      created_by: '123456',
      updated_by: '123456',
    }], {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('general_settings', null, {});
  }
};
