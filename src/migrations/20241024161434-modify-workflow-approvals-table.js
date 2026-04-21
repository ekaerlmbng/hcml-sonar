"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.removeColumn("workflow_approvals", "approve_i")
        await queryInterface.removeColumn("workflow_approvals", "revise_i")
        await queryInterface.removeColumn("workflow_approvals", "reject_i")
        await queryInterface.changeColumn("workflow_approvals", "approve", {
            type: Sequelize.STRING,
            allowNull: true,
        })
        await queryInterface.changeColumn("workflow_approvals", "reject", {
            type: Sequelize.STRING,
            allowNull: true,
        })
        await queryInterface.renameColumn(
            "workflow_approvals",
            "revise",
            "send_back"
        )
        await queryInterface.changeColumn("workflow_approvals", "send_back", {
            type: Sequelize.STRING,
            allowNull: true,
        })
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.addColumn("workflow_approvals", "approve_i", {
            type: Sequelize.STRING,
            allowNull: false,
        })
        await queryInterface.addColumn("workflow_approvals", "revise_i", {
            type: Sequelize.STRING,
            allowNull: false,
        })
        await queryInterface.addColumn("workflow_approvals", "reject_i", {
            type: Sequelize.STRING,
            allowNull: false,
        })
        await queryInterface.changeColumn("workflow_approvals", "approve", {
            type: Sequelize.STRING,
            allowNull: false,
        })
        await queryInterface.changeColumn("workflow_approvals", "reject", {
            type: Sequelize.STRING,
            allowNull: false,
        })
        await queryInterface.renameColumn(
            "workflow_approvals",
            "send_back",
            "revise"
        )
        await queryInterface.changeColumn("workflow_approvals", "revise", {
            type: Sequelize.STRING,
            allowNull: false,
        })
    },
}
