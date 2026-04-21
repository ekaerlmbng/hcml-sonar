"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addConstraint("user_has_roles", {
            fields: ["role_code"],
            type: "foreign key",
            name: "fk_user_has_roles_role_code",
            references: {
                table: "roles",
                field: "role_code",
            },
            onDelete: "RESTRICT",
            onUpdate: "RESTRICT",
        })

        await queryInterface.addConstraint("user_has_roles", {
            fields: ["user_code"],
            type: "foreign key",
            name: "fk_user_has_roles_user_code",
            references: {
                table: "users",
                field: "user_code",
            },
            onDelete: "RESTRICT",
            onUpdate: "RESTRICT",
        })
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeConstraint(
            "user_has_roles",
            "fk_user_has_roles_role_code"
        )
        await queryInterface.removeConstraint(
            "user_has_roles",
            "fk_user_has_roles_user_code"
        )
    },
}
