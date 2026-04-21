"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.bulkInsert(
            "faqs",
            [
                {
                    question: "Example Qustion 1",
                    answer: "Example Answer 1",
                    created_by: "123456",
                    updated_by: "123456",
                },
            ],
            {}
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete("faqs", null, {})
    },
}
