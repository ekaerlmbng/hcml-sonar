"use strict"
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("mail_templates", {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER,
            },
            mail_template_code: {
                type: Sequelize.STRING,
                unique: true,
                primaryKey: true,
                allowNull: false,
            },
            source_type: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            source: {
                type: Sequelize.TEXT,
                allowNull: false,
            },
            subject: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            type: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            template: {
                type: Sequelize.TEXT,
                allowNull: false,
            },
            created_by: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "users",
                    key: "user_code",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            updated_by: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "users",
                    key: "user_code",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            created_at: {
                type: "timestamp",
                allowNull: false,
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
            },
            updated_at: {
                type: "timestamp",
                allowNull: false,
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
                onUpdate: Sequelize.literal("CURRENT_TIMESTAMP"),
            },
        })
    },
    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable("mail_templates")
    },
}
