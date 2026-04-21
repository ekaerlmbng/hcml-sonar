const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const FolderAttachment = sequelize.define(
    "FolderAttachment",
    {
        id: {
            type: DataTypes.STRING(255),
            allowNull: false,
            primaryKey: true,
            autoIncrement: true,
        },
        folder_name: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        parent_code: {
            type: DataTypes.STRING(255),
            allowNull: true,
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
        tableName: "folder_attachments",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
        hooks: {
            afterCreate: async (folder, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Create",
                        model: "FolderAttachment",
                        model_id: folder.id,
                        old_values: "{}",
                        new_values: JSON.stringify(folder.toJSON()),
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },

            beforeUpdate: (folder) => {
                folder._auditOldValues = { ...folder._previousDataValues };
            },

            afterUpdate: async (folder, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Update",
                        model: "FolderAttachment",
                        model_id: folder.id,
                        old_values: JSON.stringify(folder._auditOldValues),
                        new_values: JSON.stringify(folder.toJSON()),
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },

            beforeDestroy: (folder) => {
                folder._auditOldValues = { ...folder.dataValues };
            },

            afterDestroy: async (folder, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Delete",
                        model: "FolderAttachment",
                        model_id: folder.id,
                        old_values: JSON.stringify(folder._auditOldValues),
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
FolderAttachment.associate = (models) => {
    // self relation (folder tree)
    FolderAttachment.belongsTo(models.FolderAttachment, {
        foreignKey: "parent_code",
        targetKey: "id",
        as: "parent",
    });

    FolderAttachment.hasMany(models.FolderAttachment, {
        foreignKey: "parent_code",
        sourceKey: "id",
        as: "children",
    });

    // folder → files
    FolderAttachment.hasMany(models.FileAttachment, {
        foreignKey: "folder_attachment_id",
        sourceKey: "id",
        as: "files",
    });
};

module.exports = FolderAttachment;
