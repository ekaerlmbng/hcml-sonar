"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert(
      "menus",
      [
        {
          menu_code: "dashboard",
          menu_name: "Dashboard",
          status: 1,
          created_by: "123456",
          updated_by: "123456",
        },
        {
          menu_code: "item-catalog",
          menu_name: "Item Catalog",
          status: 1,
          created_by: "123456",
          updated_by: "123456",
        },
        {
          menu_code: "general-master-data",
          menu_name: "General Master Data",
          status: 1,
          created_by: "123456",
          updated_by: "123456",
        },
        {
          menu_code: "manage-account",
          menu_name: "Manage Account",
          status: 1,
          created_by: "123456",
          updated_by: "123456",
        },
        {
          menu_code: "general-settings",
          menu_name: "General Settings",
          status: 1,
          created_by: "123456",
          updated_by: "123456",
        },
        {
          menu_code: "faq",
          menu_name: "Frequently Ask Question",
          status: 1,
          created_by: "123456",
          updated_by: "123456",
        },
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("menus", null, {});
  },
};
