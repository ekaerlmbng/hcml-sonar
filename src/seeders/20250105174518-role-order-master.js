"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.bulkInsert(
            "roles",
            [
                {
                    role_code: "creator",
                    role_name: "Creator",
                    created_by: "123456",
                    updated_by: "123456",
                },
                {
                    role_code: "head_of_department",
                    role_name: "Head of Department",
                    created_by: "123456",
                    updated_by: "123456",
                },
                {
                    role_code: "suptent_sampang",
                    role_name: "⁠Suptent Sampang",
                    created_by: "123456",
                    updated_by: "123456",
                },
                {
                    role_code: "suptent_tanjung",
                    role_name: "Suptent Tanjung",
                    created_by: "123456",
                    updated_by: "123456",
                },
                {
                    role_code: "warehouse_man_sampang",
                    role_name: "Warehouse Man Sampang",
                    created_by: "123456",
                    updated_by: "123456",
                },
                {
                    role_code: "warehouse_man_tanjung",
                    role_name: "Warehouse Man Tanjung",
                    created_by: "123456",
                    updated_by: "123456",
                },
                {
                    role_code: "receiver",
                    role_name: "Receiver",
                    created_by: "123456",
                    updated_by: "123456",
                },
            ],
            {}
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete("roles", null, {})
    },
}
