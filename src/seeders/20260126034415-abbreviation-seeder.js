'use strict';

module.exports = {
  async up (queryInterface, Sequelize) {
    const now = new Date();
    const rows = [];

    for (let i = 1; i <= 100; i++) {
      rows.push({
        id: i,
        code: `ABR-${String(i).padStart(3, '0')}`,
        description: `Abbreviation ${i}`,
        created_by: 'system',
        updated_by: 'system',
        created_at: now,
        updated_at: now,
      });
    }

    // ✅ Idempotent delete
    await queryInterface.bulkDelete(
        'abbreviations',
        {
          code: rows.map(r => r.code),
        },
        {}
    );

    // ✅ Insert
    await queryInterface.bulkInsert(
        'abbreviations',
        rows,
        {}
    );
  },

  async down (queryInterface, Sequelize) {
    const codes = [];

    for (let i = 1; i <= 100; i++) {
      codes.push(`ABR-${String(i).padStart(3, '0')}`);
    }

    await queryInterface.bulkDelete(
        'abbreviations',
        {
          code: codes,
        },
        {}
    );
  }
};
