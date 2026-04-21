"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.bulkInsert(
            "scripts",
            [
                {
                    script_code: "script-code-example",
                    description: "description example",
                    action: "action example",
                    created_by: "123456",
                    updated_by: "123456",
                },
            ],
            {}
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete("scripts", null, {})
    },
}
