const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const CatEmcrItemKeyword = sequelize.define(
    'CatEmcrItemKeyword',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
        },

        mcr_item_code: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        keyword: {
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
        tableName: 'cat_emcr_item_keywords',
        underscored: true,
        timestamps: true,

        hooks: {
            /* ===================== CREATE ===================== */
            afterCreate: async (item, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: 'Create',
                        model: 'CatEmcrItemKeyword',
                        model_id: item.id, // INTEGER (AMAN)
                        old_values: '{}',
                        new_values: JSON.stringify(item.toJSON()),
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },

            /* ===================== UPDATE ===================== */
            beforeUpdate: (item) => {
                item._auditOldValues = { ...item._previousDataValues };
            },

            afterUpdate: async (item, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: 'Update',
                        model: 'CatEmcrItemKeyword',
                        model_id: item.id,
                        old_values: JSON.stringify(item._auditOldValues),
                        new_values: JSON.stringify(item.toJSON()),
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },

            /* ===================== DELETE ===================== */
            beforeDestroy: (item) => {
                item._auditOldValues = { ...item.dataValues };
            },

            afterDestroy: async (item, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: 'Delete',
                        model: 'CatEmcrItemKeyword',
                        model_id: item.id,
                        old_values: JSON.stringify(item._auditOldValues),
                        new_values: '{}',
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },
        },
    }
);

/* ===================== ASSOCIATION ===================== */
CatEmcrItemKeyword.associate = (models) => {
    CatEmcrItemKeyword.belongsTo(models.EmcrItem, {
        foreignKey: 'mcr_item_code',
        targetKey: 'mcr_item_code',
        as: 'item',
    });
};

module.exports = CatEmcrItemKeyword
