const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const FileAttachment = sequelize.define(
    "FileAttachment",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        folder_attachment_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        file_name: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        original_filename: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        file_size: {
            type: DataTypes.DOUBLE,
            allowNull: false,
        },
        mime_type: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        uploaded_by: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        created_by: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        updated_by: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
    },
    {
        tableName: "file_attachments",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (file, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Create",
                        model: "FileAttachment",
                        model_id: file.id,
                        old_values: "{}",
                        new_values: JSON.stringify(file.toJSON()),
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },

            beforeUpdate: (file) => {
                file._auditOldValues = { ...file._previousDataValues };
            },

            afterUpdate: async (file, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Update",
                        model: "FileAttachment",
                        model_id: file.id,
                        old_values: JSON.stringify(file._auditOldValues),
                        new_values: JSON.stringify(file.toJSON()),
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },

            beforeDestroy: (file) => {
                file._auditOldValues = { ...file.dataValues };
            },

            afterDestroy: async (file, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Delete",
                        model: "FileAttachment",
                        model_id: file.id,
                        old_values: JSON.stringify(file._auditOldValues),
                        new_values: "{}",
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },
        },
    }
);

// =========================
// ASSOCIATIONS
// =========================
FileAttachment.associate = (models) => {
    // file → folder (nullable)
    FileAttachment.belongsTo(models.FolderAttachment, {
        foreignKey: "folder_attachment_id",
        targetKey: "id",
        as: "folder",
    });

    // file → user (uploaded_by → users.user_code)
    FileAttachment.belongsTo(models.User, {
        foreignKey: "uploaded_by",
        targetKey: "user_code",
        as: "uploader",
    });
};

module.exports = FileAttachment;
