"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.changeColumn("wbs_elements", "wbs_element_desc", {
            type: Sequelize.STRING,
            allowNull: true,
        })

        await queryInterface.changeColumn("eu_materials", "material_type", {
            type: Sequelize.STRING,
            allowNull: true,
        })

        await queryInterface.changeColumn("eu_materials", "material_group", {
            type: Sequelize.STRING,
            allowNull: true,
        })

        await queryInterface.changeColumn("eu_materials", "long_description", {
            type: Sequelize.TEXT,
            allowNull: true,
        })

        await queryInterface.changeColumn("eu_plants", "safety_stock", {
            type: Sequelize.INTEGER,
            allowNull: true,
        })

        await queryInterface.changeColumn("eu_plants", "mrp_type", {
            type: Sequelize.STRING,
            allowNull: true,
        })

        // await queryInterface.changeColumn("order_components", "quantity", {
        //     type: Sequelize.STRING,
        //     allowNull: false,
        // })

        await queryInterface.changeColumn(
            "order_settlement_rules",
            "percentage",
            {
                type: Sequelize.STRING,
                allowNull: false,
            }
        )

        await queryInterface.changeColumn(
            "order_settlement_rules",
            "object_number",
            {
                type: Sequelize.STRING,
                allowNull: true,
            }
        )

        await queryInterface.removeConstraint(
            "order_components",
            "order_components_order_code_fkey"
        )

        await queryInterface.addConstraint("order_components", {
            fields: ["order_code"],
            type: "foreign key",
            name: "order_components_order_code_fkey",
            references: {
                table: "orders",
                field: "order_code",
            },
            onUpdate: "CASCADE",
            onDelete: "RESTRICT",
        })

        await queryInterface.removeConstraint(
            "order_operations",
            "order_operations_order_code_fkey"
        )

        await queryInterface.addConstraint("order_operations", {
            fields: ["order_code"],
            type: "foreign key",
            name: "order_operations_order_code_fkey",
            references: {
                table: "orders",
                field: "order_code",
            },
            onUpdate: "CASCADE",
            onDelete: "RESTRICT",
        })

        await queryInterface.removeConstraint(
            "order_settlement_rules",
            "order_settlement_rules_order_code_fkey"
        )

        await queryInterface.addConstraint("order_settlement_rules", {
            fields: ["order_code"],
            type: "foreign key",
            name: "order_settlement_rules_order_code_fkey",
            references: {
                table: "orders",
                field: "order_code",
            },
            onUpdate: "CASCADE",
            onDelete: "RESTRICT",
        })

        await queryInterface.removeConstraint("orders", "orders_priority_fkey")

        await queryInterface.removeConstraint(
            "orders",
            "orders_plngrp_plant_fkey"
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.changeColumn("wbs_elements", "wbs_element_desc", {
            type: Sequelize.STRING,
            allowNull: false,
        })

        await queryInterface.changeColumn("eu_materials", "material_type", {
            type: Sequelize.STRING,
            allowNull: false,
        })

        await queryInterface.changeColumn("eu_materials", "material_group", {
            type: Sequelize.STRING,
            allowNull: false,
        })

        await queryInterface.changeColumn("eu_materials", "long_description", {
            type: Sequelize.TEXT,
            allowNull: false,
        })

        await queryInterface.changeColumn("eu_plants", "safety_stock", {
            type: Sequelize.INTEGER,
            allowNull: false,
        })

        await queryInterface.changeColumn("eu_plants", "mrp_type", {
            type: Sequelize.STRING,
            allowNull: false,
        })

        // await queryInterface.changeColumn("order_components", "quantity", {
        //     type: Sequelize.INTEGER,
        //     allowNull: false,
        // })

        await queryInterface.changeColumn(
            "order_settlement_rules",
            "percentage",
            {
                type: Sequelize.INTEGER,
                allowNull: false,
            }
        )

        await queryInterface.changeColumn(
            "order_settlement_rules",
            "object_number",
            {
                type: Sequelize.STRING,
                allowNull: false,
            }
        )

        await queryInterface.removeConstraint(
            "order_components",
            "order_components_order_code_fkey"
        )

        await queryInterface.addConstraint("order_components", {
            fields: ["order_code"],
            type: "foreign key",
            name: "order_components_order_code_fkey",
            references: {
                table: "orders",
                field: "order_code",
            },
            onUpdate: "RESTRICT",
            onDelete: "RESTRICT",
        })

        await queryInterface.removeConstraint(
            "order_operations",
            "order_operations_order_code_fkey"
        )

        await queryInterface.addConstraint("order_operations", {
            fields: ["order_code"],
            type: "foreign key",
            name: "order_operations_order_code_fkey",
            references: {
                table: "orders",
                field: "order_code",
            },
            onUpdate: "RESTRICT",
            onDelete: "RESTRICT",
        })

        await queryInterface.removeConstraint(
            "order_settlement_rules",
            "order_settlement_rules_order_code_fkey"
        )

        await queryInterface.addConstraint("order_settlement_rules", {
            fields: ["order_code"],
            type: "foreign key",
            name: "order_settlement_rules_order_code_fkey",
            references: {
                table: "orders",
                field: "order_code",
            },
            onUpdate: "RESTRICT",
            onDelete: "RESTRICT",
        })

        await queryInterface.addConstraint("orders", {
            fields: ["priority"],
            type: "foreign key",
            name: "orders_priority_fkey",
            references: {
                table: "priorities",
                field: "priority_type_priority",
            },
            onUpdate: "RESTRICT",
            onDelete: "RESTRICT",
        })

        await queryInterface.addConstraint("orders", {
            fields: ["plngrp_plant"],
            type: "foreign key",
            name: "orders_plngrp_plant_fkey",
            references: {
                table: "planner_groups",
                field: "plngrp_plant",
            },
            onUpdate: "RESTRICT",
            onDelete: "RESTRICT",
        })
    },
}
