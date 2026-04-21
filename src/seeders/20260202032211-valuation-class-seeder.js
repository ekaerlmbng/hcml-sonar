'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const now = new Date();
    const rows = [];

    // 🔁 Loop ItemName (100)
    for (let itemIndex = 1; itemIndex <= 100; itemIndex++) {
      rows.push({
        id: itemIndex,
        code: `VAL-${String(itemIndex).padStart(3, '0')}`,
        description: `Valuation ${itemIndex}`,
        created_by: 'system',
        updated_by: 'system',
        created_at: now,
        updated_at: now,
      });
    }

    // ✅ Idempotent: hapus data lama
    await queryInterface.bulkDelete(
        'valuation_classes',
        {
          code: rows.map(r => r.code),
        },
        {}
    );

    // ✅ Insert data
    await queryInterface.bulkInsert(
        'valuation_classes',
        rows,
        {}
    );
  },

  async down (queryInterface, Sequelize) {
    const codes = [];

    for (let i = 1; i <= 100; i++) {
      codes.push(`VAL-${String(i).padStart(3, '0')}`);
    }

    await queryInterface.bulkDelete(
        'valuation_classes',
        {
          code: codes,
        },
        {}
    );
  }
};
