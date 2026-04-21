"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addConstraint("role_has_permissions", {
            fields: ["role_code"],
            type: "foreign key",
            name: "fk_role_has_permissions_role_code",
            references: {
                table: "roles",
                field: "role_code",
            },
            onDelete: "RESTRICT",
            onUpdate: "RESTRICT",
        })

        await queryInterface.addConstraint("role_has_permissions", {
            fields: ["permission_code"],
            type: "foreign key",
            name: "fk_role_has_permissions_permission_code",
            references: {
                table: "permissions",
                field: "permission_code",
            },
            onDelete: "RESTRICT",
            onUpdate: "RESTRICT",
        })
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeConstraint(
            "role_has_permissions",
            "fk_role_has_permissions_role_code"
        )
        await queryInterface.removeConstraint(
            "role_has_permissions",
            "fk_role_has_permissions_permission_code"
        )
    },
}
