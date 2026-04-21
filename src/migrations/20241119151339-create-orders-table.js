"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("orders", {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER,
            },
            order_code: {
                allowNull: false,
                primaryKey: true,
                type: Sequelize.STRING,
                unique: true,
            },
            order_number: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            reference_order: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            description: {
                type: Sequelize.TEXT,
                allowNull: false,
            },
            order_type: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "order_types",
                    key: "order_type",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            priority: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "priorities",
                    key: "priority_type_priority",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            func_loc: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "func_locations",
                    key: "func_loc",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            equipment: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "equipments",
                    key: "equipment",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            plngrp_plant: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "planner_groups",
                    key: "plngrp_plant",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            main_work_center: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "main_work_centers",
                    key: "main_work_center",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            pm_activity_type: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "activity_types",
                    key: "activity_type",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            basic_start_date: {
                type: Sequelize.DATEONLY,
                allowNull: false,
            },
            basic_finish_date: {
                type: Sequelize.DATEONLY,
                allowNull: false,
            },
            item_category: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            recipient: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            unloading_point: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            phone_number: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            shipment_date: {
                type: Sequelize.DATEONLY,
                allowNull: false,
            },
            shipment_destination: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            bin_loc: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            ordered_for: {
                type: Sequelize.STRING,
                allowNull: false,
                references: {
                    model: "users",
                    key: "user_code",
                },
                onUpdate: "RESTRICT",
                onDelete: "RESTRICT",
            },
            status: {
                type: Sequelize.STRING,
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
        await queryInterface.dropTable("orders")
    },
}
