const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const EmcrItemAttachment = sequelize.define(
    "EmcrItemAttachment",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },

        mcr_item_code: {
            type: DataTypes.STRING(255),
            allowNull: false,
            references: {
                model: "emcr_items",
                key: "mcr_item_code",
            },
        },

        file_code: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: "file_attachments",
                key: "id",
            },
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
        tableName: "emcr_item_attachments",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (record, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Create",
                        model: "EmcrItemAttachment",
                        model_id: record.id,
                        old_values: "{}",
                        new_values: JSON.stringify(record.toJSON()),
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },

            beforeUpdate: (record) => {
                record._auditOldValues = { ...record._previousDataValues };
            },

            afterUpdate: async (record, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Update",
                        model: "EmcrItemAttachment",
                        model_id: record.id,
                        old_values: JSON.stringify(record._auditOldValues),
                        new_values: JSON.stringify(record.toJSON()),
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },

            beforeDestroy: (record) => {
                record._auditOldValues = { ...record.dataValues };
            },

            afterDestroy: async (record, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Delete",
                        model: "EmcrItemAttachment",
                        model_id: record.id,
                        old_values: JSON.stringify(record._auditOldValues),
                        new_values: "{}",
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },
        },
    }
);

/* =========================================================
   ASSOCIATIONS
========================================================= */

EmcrItemAttachment.associate = (models) => {
    // emcr_item_attachments → emcr_items
    EmcrItemAttachment.belongsTo(models.EmcrItem, {
        as: "emcr_item",
        foreignKey: "mcr_item_code",
        targetKey: "mcr_item_code",
    });

    // emcr_item_attachments → file_attachments
    EmcrItemAttachment.belongsTo(models.FileAttachment, {
        as: "file",
        foreignKey: "file_code",
        targetKey: "id",
    });
};

module.exports = EmcrItemAttachment;
