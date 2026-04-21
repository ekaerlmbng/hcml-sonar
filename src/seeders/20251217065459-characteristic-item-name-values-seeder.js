'use strict';

module.exports = {
  async up (queryInterface, Sequelize) {

    const now = new Date();
    const rows = [];

    // 🔹 Ambil semua abbreviation code
    const [abbrevs] = await queryInterface.sequelize.query(
        `SELECT code FROM abbreviations`
    );

    if (!abbrevs.length) {
      throw new Error('Abbreviation data is empty. Run abbreviation seeder first.');
    }

    const abbrevCodes = abbrevs.map(a => a.code);

    // 🔁 100 Item
    for (let itemIndex = 1; itemIndex <= 100; itemIndex++) {
      const inc = `INC-${String(itemIndex).padStart(4, '0')}`;

      // 🔁 5 characteristic per item
      for (let charIndex = 1; charIndex <= 5; charIndex++) {
        const charCode = `CHAR-${String(charIndex).padStart(3, '0')}`;
        const cinCode = `CIN-${inc}-${charCode}`;

        // 🔁 5 value per characteristic
        for (let valIndex = 1; valIndex <= 5; valIndex++) {
          const randomAbbrev =
              abbrevCodes[Math.floor(Math.random() * abbrevCodes.length)];

          rows.push({
            cinv_code: `CINV-${cinCode}-${valIndex}`,
            cin_code: cinCode,
            characteristic_value: `Value ${valIndex}`,
            abbreviation: randomAbbrev, // 🎯 random dari abbreviations
            approved: 0,
            created_by: 'system',
            updated_by: 'system',
            created_at: now,
            updated_at: now,
          });
        }
      }
    }

    // ✅ Idempotent delete
    await queryInterface.bulkDelete(
        'characteristic_item_name_values',
        {
          cinv_code: rows.map(r => r.cinv_code),
        },
        {}
    );

    // ✅ Insert
    await queryInterface.bulkInsert(
        'characteristic_item_name_values',
        rows,
        {}
    );
  },

  async down (queryInterface, Sequelize) {

    const codes = [];

    for (let itemIndex = 1; itemIndex <= 100; itemIndex++) {
      const inc = `INC-${String(itemIndex).padStart(4, '0')}`;

      for (let charIndex = 1; charIndex <= 5; charIndex++) {
        const charCode = `CHAR-${String(charIndex).padStart(3, '0')}`;
        const cinCode = `CIN-${inc}-${charCode}`;

        for (let valIndex = 1; valIndex <= 5; valIndex++) {
          codes.push(`CINV-${cinCode}-${valIndex}`);
        }
      }
    }

    await queryInterface.bulkDelete(
        'characteristic_item_name_values',
        {
          cinv_code: codes,
        },
        {}
    );
  }
};
