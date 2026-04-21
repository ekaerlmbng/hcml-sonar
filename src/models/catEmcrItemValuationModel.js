const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const CatEmcrItemValuation = sequelize.define(
    "CatEmcrItemValuation",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },

        mcr_item_code: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        valuation_area: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        valuation_class: {
            type: DataTypes.STRING(255),
            allowNull: false,
            references: {
                model: "ValuationClass",
                key: "code",
            },
        },

        valuation_type: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        valuation_category: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        moving_price: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        stock_class: {
            type: DataTypes.STRING,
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
        tableName: "cat_emcr_item_valuations",
        underscored: true,
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            /* =====================================================
             * CREATE
             * ===================================================== */
            afterCreate: async (item, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Create",
                        model: "CatEmcrItemValuation",
                        model_id: item.id, // INTEGER AMAN
                        old_values: "{}",
                        new_values: JSON.stringify(item.toJSON()),
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },

            /* =====================================================
             * UPDATE
             * ===================================================== */
            beforeUpdate: (item) => {
                item._auditOldValues = {
                    ...item._previousDataValues,
                };
            },

            afterUpdate: async (item, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Update",
                        model: "CatEmcrItemValuation",
                        model_id: item.id,
                        old_values: JSON.stringify(item._auditOldValues),
                        new_values: JSON.stringify(item.toJSON()),
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },

            /* =====================================================
             * DELETE
             * ===================================================== */
            beforeDestroy: (item) => {
                item._auditOldValues = {
                    ...item.dataValues,
                };
            },

            afterDestroy: async (item, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Delete",
                        model: "CatEmcrItemValuation",
                        model_id: item.id,
                        old_values: JSON.stringify(item._auditOldValues),
                        new_values: "{}",
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },
        },
    }
);

/* =====================================================
     * ASSOCIATIONS
     * ===================================================== */
CatEmcrItemValuation.associate = (models) => {
    CatEmcrItemValuation.belongsTo(models.EmcrItem, {
        foreignKey: "mcr_item_code",
        targetKey: "mcr_item_code",
        as: "emcrItem",
    });

    CatEmcrItemValuation.belongsTo(models.Plant, {
        foreignKey: "valuation_area",
        targetKey: "plant",
        as: "valuation_area_detail",
    });

    CatEmcrItemValuation.belongsTo(models.ValuationClass, {
        foreignKey: "valuation_class",
        targetKey: "code",
        as: "val_class_detail",
    });
};

module.exports = CatEmcrItemValuation;