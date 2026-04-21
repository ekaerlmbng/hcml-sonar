'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert(
        "roles",
        [
          { "role_code": "creator", "role_name": "Creator", "created_by":"123456", "updated_by": "123456" },
          { "role_code": "head-of-department", "role_name": "Head of Department", "created_by":"123456", "updated_by": "123456" },
          { "role_code": "suptent-sampang", "role_name": "Suptent Sampang", "created_by":"123456", "updated_by": "123456" },
          { "role_code": "suptent-tanjung", "role_name": "Suptent Tanjung", "created_by":"123456", "updated_by": "123456" },
          { "role_code": "warehouse-man-sampang", "role_name": "Warehouse Man Sampang", "created_by":"123456", "updated_by": "123456" },
          { "role_code": "warehouse-man-tanjung", "role_name": "Warehouse Man Tanjung", "created_by":"123456", "updated_by": "123456" },
          { "role_code": "receiver", "role_name": "Receiver", "created_by":"123456", "updated_by": "123456" }
        ],
        {}
    )
    await queryInterface.bulkInsert(
        "permissions",
        [
          {
            "permission_code": "workorder-header-view",
            "permission_name": "Workorder Header View",
            "sub_menu_code": "work-order-create",
            "created_by": "123456",
            "updated_by": "123456"
          },
          {
            "permission_code": "workorder-header-edit",
            "permission_name": "Workorder Header Edit",
            "sub_menu_code": "work-order-create",
            "created_by": "123456",
            "updated_by": "123456"
          },
          {
            "permission_code": "workorder-operation-view",
            "permission_name": "Workorder Operation View",
            "sub_menu_code": "work-order-create",
            "created_by": "123456",
            "updated_by": "123456"
          },
          {
            "permission_code": "workorder-operation-edit",
            "permission_name": "Workorder Operation Edit",
            "sub_menu_code": "work-order-create",
            "created_by": "123456",
            "updated_by": "123456"
          },
          {
            "permission_code": "workorder-settlement-rule-view",
            "permission_name": "Workorder Settlement Rule View",
            "sub_menu_code": "work-order-create",
            "created_by": "123456",
            "updated_by": "123456"
          },
          {
            "permission_code": "workorder-settlement-rule-edit",
            "permission_name": "Workorder Settlement Rule Edit",
            "sub_menu_code": "work-order-create",
            "created_by": "123456",
            "updated_by": "123456"
          },
          {
            "permission_code": "workorder-shipping-view",
            "permission_name": "Workorder Shipping View",
            "sub_menu_code": "work-order-create",
            "created_by": "123456",
            "updated_by": "123456"
          },
          {
            "permission_code": "workorder-shipping-edit",
            "permission_name": "Workorder Shipping Edit",
            "sub_menu_code": "work-order-create",
            "created_by": "123456",
            "updated_by": "123456"
          },
          {
            "permission_code": "workorder-component-view",
            "permission_name": "Workorder Component View",
            "sub_menu_code": "work-order-create",
            "created_by": "123456",
            "updated_by": "123456"
          },
          {
            "permission_code": "workorder-component-edit",
            "permission_name": "Workorder Component Edit",
            "sub_menu_code": "work-order-create",
            "created_by": "123456",
            "updated_by": "123456"
          },
          {
            "permission_code": "workorder-create",
            "permission_name": "Workorder Create",
            "sub_menu_code": "work-order-create",
            "created_by": "123456",
            "updated_by": "123456"
          },
          {
            "permission_code": "workorder-resend",
            "permission_name": "Workorder Resend",
            "sub_menu_code": "work-order-create",
            "created_by": "123456",
            "updated_by": "123456"
          }
        ],
        {}
    )
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('permissions', null, {
      truncate: true,
      restartIdentity: true,
      cascade: true,
    });
    await queryInterface.bulkDelete('roles', null, {
      truncate: true,
      restartIdentity: true,
      cascade: true,
    });
  }
};
