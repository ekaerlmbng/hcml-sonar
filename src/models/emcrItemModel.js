const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const EmcrItem = sequelize.define(
    "EmcrItem",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            unique: true,
        },

        mcr_code: {
            type: DataTypes.STRING(255),
            allowNull: false,
            references: {
                model: "Emcr",
                key: "mcr_code",
            },
        },

        mcr_item_code: {
            type: DataTypes.STRING(255),
            allowNull: false,
            primaryKey: true,
        },

        request_objective: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        material_number: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        item_type: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        uom: {
            type: DataTypes.STRING(255),
            allowNull: false,
            references: {
                model: "Uom",
                key: "code",
            },
        },

        currency: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        estimated_price: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        source_estimated_price: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        attachment: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        specification: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        critical_consideration: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        safety_consideration: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        inc: {
            type: DataTypes.STRING(255),
            allowNull: false,
            references: {
                model: "ItemName",
                key: "inc",
            },
        },

        equipment: {
            type: DataTypes.JSONB,
            allowNull: true,
        },

        notes: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        mrp_assessment: {
            type: DataTypes.JSONB,
            allowNull: false,
        },

        inspection_needed: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        photo: {
            type: DataTypes.JSONB,
            allowNull: false,
        },

        stock_class: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        /* =========================
           CATALOG FIELDS
        ========================= */

        cat_inc: {
            type: DataTypes.STRING(255),
            allowNull: false,
            references: {
                model: "ItemName",
                key: "inc",
            },
        },

        cat_item_type: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        cat_uom: {
            type: DataTypes.STRING(255),
            allowNull: false,
            references: {
                model: "Uom",
                key: "code",
            },
        },

        cat_material_type: {
            type: DataTypes.STRING(255),
            allowNull: true,
            references: {
                model: "MaterialType",
                key: "code",
            },
        },

        cat_material_group: {
            type: DataTypes.STRING(255),
            allowNull: true,
            references: {
                model: "MaterialGroup",
                key: "code",
            },
        },

        cat_old_material_number: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        cat_ext_material_group: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        cat_notes: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        cat_short_description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },

        cat_po_vertical: {
            type: DataTypes.TEXT,
            allowNull: true,
        },

        cat_po_horizontal: {
            type: DataTypes.TEXT,
            allowNull: true,
        },

        cat_critical_consideration:{
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        cat_safety_consideration:{
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        cat_batch_management:{
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        cat_industry_sector:{
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        cat_equipment:{
            type: DataTypes.JSONB,
            allowNull: true,
        },

        cat_currency: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        cat_estimated_price: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        catalouger_at: {
            type: DataTypes.DATE,
            allowNull: true,
        },

        catalogued_by: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model:"User",
                key:"user_code"
            }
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
        tableName: "emcr_items",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (item, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Create",
                        model: "EmcrItem",
                        model_id: item.id, // ⚠️ INTEGER (AMAN)
                        old_values: "{}",
                        new_values: JSON.stringify(item.toJSON()),
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },

            beforeUpdate: (item) => {
                item._auditOldValues = { ...item._previousDataValues };
            },

            afterUpdate: async (item, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Update",
                        model: "EmcrItem",
                        model_id: item.id,
                        old_values: JSON.stringify(item._auditOldValues),
                        new_values: JSON.stringify(item.toJSON()),
                        transaction: options.transaction,
                    },
                    audit.models
                );
            },

            beforeDestroy: (item) => {
                item._auditOldValues = { ...item.dataValues };
            },

            afterDestroy: async (item, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                await auditService.createAudit(
                    audit.req,
                    {
                        action: "Delete",
                        model: "EmcrItem",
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

/* =========================================================
   ASSOCIATIONS
========================================================= */

EmcrItem.associate = (models) => {
    EmcrItem.belongsTo(models.Emcr, {
        as: "emcr",
        foreignKey: "mcr_code",
        targetKey: "mcr_code",
    });

    EmcrItem.belongsTo(models.Uom, {
        as: "uom_detail",
        foreignKey: "uom",
        targetKey: "code",
    });

    EmcrItem.belongsTo(models.ItemName, {
        as: "item_name_detail",
        foreignKey: "inc",
        targetKey: "inc",
    });

    // catalog relations
    EmcrItem.belongsTo(models.ItemName, {
        as: "cat_item_name_detail",
        foreignKey: "cat_inc",
        targetKey: "inc",
        constraints: false, // kalau cat_inc boleh null / data tidak selalu ada
    });

    EmcrItem.belongsTo(models.Uom, {
        as: "cat_uom_detail",
        foreignKey: "cat_uom",
        targetKey: "code",
    });

    EmcrItem.belongsTo(models.MaterialType, {
        as: "cat_material_type_detail",
        foreignKey: "cat_material_type",
        targetKey: "code",
    });

    EmcrItem.belongsTo(models.MaterialGroup, {
        as: "cat_material_group_detail",
        foreignKey: "cat_material_group",
        targetKey: "code",
    });

    // children
    EmcrItem.hasMany(models.EmcrItemNote, {
        as: "notes_list",
        foreignKey: "mcr_item_code",
        sourceKey: "mcr_item_code",
    });

    EmcrItem.hasMany(models.EmcrItemManufacturer, {
        as: "manufacturers",
        foreignKey: "mcr_item_code",
        sourceKey: "mcr_item_code",
    });

    EmcrItem.hasMany(models.EmcrItemAttachment, {
        as: "attachments",
        foreignKey: "mcr_item_code",
        sourceKey: "mcr_item_code",
    });

    EmcrItem.hasMany(models.CatEmcrItemPlant, {
        foreignKey: "mcr_item_code",
        sourceKey: "mcr_item_code",
        as: "cat_plants",
    });

    EmcrItem.hasMany(models.CatEmcrItemLocation, {
        foreignKey: "mcr_item_code",
        sourceKey: "mcr_item_code",
        as: "cat_locations",
    });

    EmcrItem.hasMany(models.CatEmcrItemCharacteristicValue, {
        foreignKey: "mcr_item_code",
        sourceKey: "mcr_item_code",
        as: "cat_item_value",
    });

    EmcrItem.hasMany(models.CatEmcrItemManufacturer, {
        foreignKey: "mcr_item_code",
        sourceKey: "mcr_item_code",
        as: "cat_manufacturers",
    });

    EmcrItem.hasMany(models.CatEmcrItemValuation, {
        foreignKey: "mcr_item_code",
        sourceKey: "mcr_item_code",
        as: "cat_valuations",
    });

    EmcrItem.hasMany(models.CatEmcrItemAttachment, {
        foreignKey: "mcr_item_code",
        sourceKey: "mcr_item_code",
        as: "cat_attachments",
    });

    EmcrItem.hasMany(models.CatEmcrItemKeyword, {
        foreignKey: "mcr_item_code",
        sourceKey: "mcr_item_code",
        as: "cat_keywords",
    });
    EmcrItem.belongsTo(models.User, {
        foreignKey: "catalogued_by",
        targetKey: "user_code",
        as: "catalogued_by_name",
    });
};

module.exports = EmcrItem;