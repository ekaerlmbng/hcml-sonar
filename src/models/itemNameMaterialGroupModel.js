const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const ItemNameMaterialGroup = sequelize.define(
    "ItemNameMaterialGroup",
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
        material_group: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "material_groups",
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
        tableName: "item_name_material_groups",
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (material_group, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Create",
                    model: "ItemNameMaterialGroup",
                    model_id: material_group.id,
                    old_values: "{}",
                    new_values: JSON.stringify(material_group.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(audit.req, data, audit.models);
            },

            beforeUpdate: (material_group) => {
                material_group._auditOldValues = { ...material_group._previousDataValues };
            },

            afterUpdate: async (material_group, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Update",
                    model: "ItemNameMaterialGroup",
                    model_id: material_group.id,
                    old_values: JSON.stringify(material_group._auditOldValues),
                    new_values: JSON.stringify(material_group.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(audit.req, data, audit.models);
            },

            beforeDestroy: (material_group) => {
                material_group._auditOldValues = { ...material_group.dataValues };
            },

            afterDestroy: async (material_group, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Delete",
                    model: "ItemNameMaterialGroup",
                    model_id: material_group.id,
                    old_values: JSON.stringify(material_group._auditOldValues),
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
ItemNameMaterialGroup.associate = (models) => {
    ItemNameMaterialGroup.belongsTo(models.ItemName, {
        as: "item_name_detail",
        foreignKey: "inc",
        targetKey: "inc",
    });
    ItemNameMaterialGroup.belongsTo(models.MaterialGroup, {
        as: "material_groups_detail",
        foreignKey: "material_group",
        targetKey: "code",
    });
};

module.exports = ItemNameMaterialGroup;