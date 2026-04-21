const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const Note = sequelize.define(
    "Note",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        title: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        note: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        created_by: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        updated_by: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        tableName: "notes",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (note, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Create",
                    model: "Note",
                    model_id: note.id,
                    old_values: "{}",
                    new_values: JSON.stringify(note.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(
                    audit.req,
                    data,
                    audit.models
                );
            },

            beforeUpdate: (note) => {
                note._auditOldValues = {
                    ...note._previousDataValues,
                };
            },

            afterUpdate: async (note, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Update",
                    model: "Note",
                    model_id: note.id,
                    old_values: JSON.stringify(note._auditOldValues),
                    new_values: JSON.stringify(note.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(
                    audit.req,
                    data,
                    audit.models
                );
            },

            beforeDestroy: (note) => {
                note._auditOldValues = { ...note.dataValues };
            },

            afterDestroy: async (note, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Delete",
                    model: "Note",
                    model_id: note.id,
                    old_values: JSON.stringify(note._auditOldValues),
                    new_values: "{}",
                    transaction: options.transaction,
                };

                await auditService.createAudit(
                    audit.req,
                    data,
                    audit.models
                );
            },
        },
    }
);

module.exports = Note;
