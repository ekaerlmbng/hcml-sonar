"use strict"
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("workflow_conditions", {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER,
            },
            wfc_code: {
                type: Sequelize.STRING,
                unique: true,
                primaryKey: true,
                allowNull: false,
            },
            wf_code: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "workflows",
                    key: "wf_code",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            condition: {
                type: Sequelize.STRING,
                allowNull: false,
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
        await queryInterface.dropTable("workflow_conditions")
    },
}
