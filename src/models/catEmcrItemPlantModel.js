const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const CatEmcrItemPlant = sequelize.define(
    "CatEmcrItemPlant",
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

        plant: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        profit_center: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        pur_group: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        mrp_type: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        reorder_point: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        max_stock: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        forecast_model: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        hitorical_period: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },

        lot_size: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        mrp_controller: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        planned_delivery: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        gr_time: {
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
        tableName: "cat_emcr_item_plants",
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
                        model: "CatEmcrItemPlant",
                        model_id: item.id,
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
                        model: "CatEmcrItemPlant",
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
                        model: "CatEmcrItemPlant",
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
CatEmcrItemPlant.associate = (models) => {
    CatEmcrItemPlant.belongsTo(models.EmcrItem, {
        foreignKey: "mcr_item_code",
        targetKey: "mcr_item_code",
        as: "emcrItem",
    });

    CatEmcrItemPlant.belongsTo(models.Plant, {
        foreignKey: "plant",
        targetKey: "plant",
        as: "plant_detail",
    });

    CatEmcrItemPlant.belongsTo(models.ProfitCenter, {
        foreignKey: "profit_center",
        targetKey: "code",
        as: "profit_center_detail",
    });

    CatEmcrItemPlant.belongsTo(models.PurchasingGroup, {
        foreignKey: "pur_group",
        targetKey: "purchasing_group",
        as: "purchasing_group_detail",
    });

    CatEmcrItemPlant.belongsTo(models.MrpType, {
        foreignKey: "mrp_type",
        targetKey: "mrp_type",
        as: "mrp_type_detail",
    });
};

module.exports = CatEmcrItemPlant;
