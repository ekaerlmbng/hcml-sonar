'use strict';

module.exports = {
  async up (queryInterface, Sequelize) {
    const items = [];
    const now = new Date();

    for (let i = 1; i <= 100; i++) {
      const inc = `INC-${String(i).padStart(4, '0')}`;

      items.push({
        client: 'HCML',
        inc,
        item_name: `Item Name ${i}`,
        short_name: `Item${i}`,
        definition_eng: `Definition in English for Item ${i}`,
        definition_ind: `Definisi dalam Bahasa Indonesia untuk Item ${i}`,
        status: 'ACTIVE',
        created_by: 'system',
        updated_by: 'system',
        created_at: now,
        updated_at: now,
      });
    }

    // ✅ Idempotent: hapus dulu INC yg sama (biar tidak dobel)
    await queryInterface.bulkDelete(
        'item_names',
        {
          inc: items.map(i => i.inc),
        },
        {}
    );

    // ✅ Insert
    await queryInterface.bulkInsert('item_names', items, {});
  },

  async down (queryInterface, Sequelize) {
    const incList = [];

    for (let i = 1; i <= 100; i++) {
      incList.push(`INC-${String(i).padStart(4, '0')}`);
    }

    await queryInterface.bulkDelete(
        'item_names',
        {
          inc: incList,
        },
        {}
    );
  }
};
