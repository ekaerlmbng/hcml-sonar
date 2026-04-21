'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('file_attachments', {
      id: {
        allowNull: false,
        autoIncrement: true,
        type: Sequelize.INTEGER,
        primaryKey: true,
      },

      folder_attachment_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'folder_attachments',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },

      file_name: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      original_filename: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      file_size: {
        type: Sequelize.DOUBLE,
        allowNull: false,
      },

      mime_type: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      uploaded_by: {
        type: Sequelize.STRING(255),
        allowNull: false,
        references: {
          model: 'users',
          key: 'user_code',
        },
      },

      created_by: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      updated_by: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },

      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('file_attachments');
  },
};