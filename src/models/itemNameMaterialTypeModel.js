const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const ItemNameMaterialType = sequelize.define(
    "ItemNameMaterialType",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false,
        },
        inc: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "item_names",
                key: "inc",
            },
        },
        material_type: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "material_types",
                key: "code",
            },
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
        timestamps: true,
        tableName: "item_name_material_types",
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (material_type, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Create",
                    model: "ItemNameMaterialType",
                    model_id: material_type.id,
                    old_values: "{}",
                    new_values: JSON.stringify(material_type.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(audit.req, data, audit.models);
            },

            beforeUpdate: (material_type) => {
                material_type._auditOldValues = { ...material_type._previousDataValues };
            },

            afterUpdate: async (material_type, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Update",
                    model: "ItemNameMaterialType",
                    model_id: material_type.id,
                    old_values: JSON.stringify(material_type._auditOldValues),
                    new_values: JSON.stringify(material_type.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(audit.req, data, audit.models);
            },

            beforeDestroy: (material_type) => {
                material_type._auditOldValues = { ...material_type.dataValues };
            },

            afterDestroy: async (material_type, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Delete",
                    model: "ItemNameMaterialType",
                    model_id: material_type.id,
                    old_values: JSON.stringify(material_type._auditOldValues),
                    new_values: "{}",
                    transaction: options.transaction,
                };

                await auditService.createAudit(audit.req, data, audit.models);
            },
        },
    }
);

// =================================
// ASSOCIATIONS
// =================================
ItemNameMaterialType.associate = (models) => {
    ItemNameMaterialType.belongsTo(models.ItemName, {
        as: "item_name_detail",
        foreignKey: "inc",
        targetKey: "inc",
    });
    ItemNameMaterialType.belongsTo(models.MaterialType, {
        as: "material_types_detail",
        foreignKey: "material_type",
        targetKey: "code",
    });
};

module.exports = ItemNameMaterialType;