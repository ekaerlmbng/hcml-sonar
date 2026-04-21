'use strict';
 
 /** @type {import('sequelize-cli').Migration} */
 module.exports = {
   async up (queryInterface, Sequelize) {
     await queryInterface.addColumn("expediting_recipients", "po_number", {
       type: Sequelize.STRING,
       allowNull: false,
       references: {
         model: "purchase_orders",
         key: "po_number",
       }
     })
   },
 
   async down (queryInterface, Sequelize) {
     await queryInterface.removeColumn("expediting_recipients", "po_number")
   }
 };