'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert('notifications', [{
      notifiable_type: 'type_1',
      user_code: '123456',
      notification_data:'Test 123',
      read_at: null,
    },{
      notifiable_type: 'type_2',
      user_code: '123456',
      notification_data:'Test 1234',
      read_at: null,
    },{
      notifiable_type: 'type_3',
      user_code: '123456',
      notification_data:'Test 12345',
      read_at: null,
    }], {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('notifications', null, {});
  }
};
