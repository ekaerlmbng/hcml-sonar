"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.bulkInsert(
            "mail_templates",
            [
                {
                    mail_template_code: "mail-template-code-example",
                    source_type: "Source type example",
                    source: "Source example",
                    subject: "subject example",
                    type: "type example",
                    template: "tempalte example",
                    created_by: "123456",
                    updated_by: "123456",
                },
            ],
            {}
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete("mail_templates", null, {})
    },
}
