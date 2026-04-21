"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.changeColumn("orders", "description", {
            allowNull: true,
            type: Sequelize.TEXT,
        })

        await queryInterface.changeColumn("orders", "order_type", {
            allowNull: true,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "priority", {
            allowNull: true,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "func_loc", {
            allowNull: true,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "equipment", {
            allowNull: true,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "plngrp_plant", {
            allowNull: true,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "main_work_center", {
            allowNull: true,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "pm_activity_type", {
            allowNull: true,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "basic_start_date", {
            allowNull: true,
            type: Sequelize.DATEONLY,
        })

        await queryInterface.changeColumn("orders", "basic_finish_date", {
            allowNull: true,
            type: Sequelize.DATEONLY,
        })

        await queryInterface.changeColumn("orders", "item_category", {
            allowNull: true,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "recipient", {
            allowNull: true,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "phone_number", {
            allowNull: true,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "shipment_date", {
            allowNull: true,
            type: Sequelize.DATEONLY,
        })

        await queryInterface.changeColumn("orders", "shipment_destination", {
            allowNull: true,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "bin_loc", {
            allowNull: true,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "ordered_for", {
            allowNull: true,
            type: Sequelize.STRING,
        })

        await queryInterface.removeColumn("orders", "unloading_point")

        await queryInterface.addColumn(
            "order_components",
            "unloading_point",
            {
                type: Sequelize.STRING,
                allowNull: false,
            },
            {
                after: "material_number",
            }
        )

        await queryInterface.addColumn(
            "plant_locations",
            "unloading_point",
            {
                type: Sequelize.STRING,
                allowNull: false,
                defaultValue: "Sampang",
            },
            {
                after: "plant_location",
            }
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.changeColumn("orders", "description", {
            allowNull: false,
            type: Sequelize.TEXT,
        })

        await queryInterface.changeColumn("orders", "order_type", {
            allowNull: false,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "priority", {
            allowNull: false,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "func_loc", {
            allowNull: false,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "equipment", {
            allowNull: false,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "plngrp_plant", {
            allowNull: false,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "main_work_center", {
            allowNull: false,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "pm_activity_type", {
            allowNull: false,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "basic_start_date", {
            allowNull: false,
            type: Sequelize.DATEONLY,
        })

        await queryInterface.changeColumn("orders", "basic_finish_date", {
            allowNull: false,
            type: Sequelize.DATEONLY,
        })

        await queryInterface.changeColumn("orders", "item_category", {
            allowNull: false,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "recipient", {
            allowNull: false,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "phone_number", {
            allowNull: false,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "shipment_date", {
            allowNull: false,
            type: Sequelize.DATEONLY,
        })

        await queryInterface.changeColumn("orders", "shipment_destination", {
            allowNull: false,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "bin_loc", {
            allowNull: false,
            type: Sequelize.STRING,
        })

        await queryInterface.changeColumn("orders", "ordered_for", {
            allowNull: false,
            type: Sequelize.STRING,
        })

        await queryInterface.addColumn("orders", "unloading_point", {
            type: Sequelize.STRING,
            allowNull: false,
        })

        await queryInterface.removeColumn("order_components", "unloading_point")

        await queryInterface.removeColumn("plant_locations", "unloading_point")
    },
}
