'use strict';

module.exports = {
  async up (queryInterface, Sequelize) {

    const now = new Date();

    const characteristics = [];

    for (let i = 1; i <= 50; i++) {
      characteristics.push({
        id: i,
        code: `CHAR-${String(i).padStart(3, '0')}`,
        characteristic: `Characteristic ${i}`,
        char_sap: `SAP_CHAR_${i}`,
        single_or_multiple: i % 2 === 0 ? 'SINGLE' : 'MULTIPLE',
        created_by: 'system',
        updated_by: 'system',
        created_at: now,
        updated_at: now,
      });
    }

    // ✅ Idempotent: hapus dulu data dengan code yg sama
    await queryInterface.bulkDelete(
        'characteristics',
        {
          code: characteristics.map(c => c.code),
        },
        {}
    );

    // ✅ Insert data
    await queryInterface.bulkInsert(
        'characteristics',
        characteristics,
        {}
    );
  },

  async down (queryInterface, Sequelize) {

    const codes = [];
    for (let i = 1; i <= 50; i++) {
      codes.push(`CHAR-${String(i).padStart(3, '0')}`);
    }

    await queryInterface.bulkDelete(
        'characteristics',
        {
          code: codes,
        },
        {}
    );
  }
};
