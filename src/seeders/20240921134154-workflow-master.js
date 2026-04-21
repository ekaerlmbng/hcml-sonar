"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.bulkInsert(
            "workflows",
            [
                {
                    wf_code: "workflow-code-example",
                    workflow_type: "workflow type example",
                    source_type: "source type example",
                    source: "source example",
                    status: 1,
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
