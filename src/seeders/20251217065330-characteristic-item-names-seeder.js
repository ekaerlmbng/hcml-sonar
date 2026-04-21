'use strict';

module.exports = {
  async up (queryInterface, Sequelize) {

    const now = new Date();
    const rows = [];

    let idCounter = 1;

    // 🔁 Loop ItemName (100)
    for (let itemIndex = 1; itemIndex <= 100; itemIndex++) {
      const inc = `INC-${String(itemIndex).padStart(4, '0')}`;

      // 🔁 Setiap item punya 5 characteristic
      for (let charIndex = 1; charIndex <= 5; charIndex++) {
        const characteristicCode = `CHAR-${String(charIndex).padStart(3, '0')}`;

        rows.push({
          id: idCounter++,
          code: `CIN-${inc}-${characteristicCode}`,
          sequence: charIndex,
          sequence_shortdes: charIndex,
          inc,
          characteristic_code: characteristicCode,
          type: charIndex % 2 === 0 ? 'TEXT' : 'SELECT',
          separator: '-',
          is_mandatory: charIndex % 2 === 0 ? 'NO' : 'YES',
          created_by: 'system',
          updated_by: 'system',
          created_at: now,
          updated_at: now,
        });
      }
    }

    // ✅ Idempotent: hapus data lama
    await queryInterface.bulkDelete(
        'characteristic_item_names',
        {
          code: rows.map(r => r.code),
        },
        {}
    );

    // ✅ Insert data
    await queryInterface.bulkInsert(
        'characteristic_item_names',
        rows,
        {}
    );
  },

  async down (queryInterface, Sequelize) {

    const codes = [];

    for (let itemIndex = 1; itemIndex <= 100; itemIndex++) {
      const inc = `INC-${String(itemIndex).padStart(4, '0')}`;

      for (let charIndex = 1; charIndex <= 5; charIndex++) {
        const characteristicCode = `CHAR-${String(charIndex).padStart(3, '0')}`;
        codes.push(`CIN-${inc}-${characteristicCode}`);
      }
    }

    await queryInterface.bulkDelete(
        'characteristic_item_names',
        {
          code: codes,
        },
        {}
    );
  }
};
