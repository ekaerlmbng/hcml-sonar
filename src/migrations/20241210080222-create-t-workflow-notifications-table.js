'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable("t_workflow_notifications", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      t_wf_step_code: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "t_workflow_steps",
          key: "t_wf_step_code",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      notification_template_code: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "notification_templates",
          key: "notification_template_code",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      mail_template_code: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "mail_templates",
          key: "mail_template_code",
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT",
      },
      send_wa: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      key: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      to: {
        allowNull: false,
        type: Sequelize.STRING,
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

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable("t_workflow_notifications")
  }
};
