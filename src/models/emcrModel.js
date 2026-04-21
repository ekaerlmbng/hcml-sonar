const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const Emcr = sequelize.define(
    "Emcr",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            unique: true,
            allowNull: false,
        },

        mcr_code: {
            type: DataTypes.STRING(255),
            allowNull: false,
            primaryKey: true,
        },

        mcr_number: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        subject: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        request_type: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        request_for: {
            type: DataTypes.STRING(255),
            allowNull: false,
            references: {
                model: "User",
                key: "user_code",
            },
        },

        cc_person: {
            type: DataTypes.JSONB,
            allowNull: false,
        },

        departement: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        release_date: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        document: {
            type: DataTypes.JSONB,
            allowNull: false,
        },

        estimated_price_document: {
            type: DataTypes.JSONB,
            allowNull: false,
        },

        status: {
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
        tableName: "emcrs",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (emcr, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Create",
                        model: "Emcr",
                        model_id: emcr.id,
                        old_values: "{}",
                        new_values: JSON.stringify(emcr.toJSON()),
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },

            beforeUpdate: (emcr) => {
                emcr._auditOldValues = { ...emcr._previousDataValues };
            },

            afterUpdate: async (emcr, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Update",
                        model: "Emcr",
                        model_id: emcr.id,
                        old_values: JSON.stringify(emcr._auditOldValues),
                        new_values: JSON.stringify(emcr.toJSON()),
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },

            beforeDestroy: (emcr) => {
                emcr._auditOldValues = { ...emcr.dataValues };
            },

            afterDestroy: async (emcr, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Delete",
                        model: "Emcr",
                        model_id: emcr.id,
                        old_values: JSON.stringify(emcr._auditOldValues),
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

Emcr.associate = (models) => {
    Emcr.hasMany(models.EmcrItem, {
        as: "emcr_items",
        foreignKey: "mcr_code",
        sourceKey: "mcr_code",
    });

    Emcr.belongsTo(models.User, {
        as: "request_for_detail",
        foreignKey: "request_for",
        sourceKey: "user_code",
    });

    Emcr.belongsTo(models.User, {
        as: "created_by_detail",
        foreignKey: "created_by",
        sourceKey: "user_code",
    });

    Emcr.hasMany(models.TransactionLog, {
        as: "transaction_logs",
        foreignKey: "log_key",
        sourceKey:"mcr_code"
    });
};

module.exports = Emcr;
