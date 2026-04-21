const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const ItemNameColloquial = sequelize.define(
    "ItemNameColloquial",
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
        colloquial_name: {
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
        timestamps: true,
        tableName: "item_name_colloquials",
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (colloquial, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Create",
                    model: "ItemNameColloquial",
                    model_id: colloquial.id,
                    old_values: "{}",
                    new_values: JSON.stringify(colloquial.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(audit.req, data, audit.models);
            },

            beforeUpdate: (colloquial) => {
                colloquial._auditOldValues = { ...colloquial._previousDataValues };
            },

            afterUpdate: async (colloquial, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Update",
                    model: "ItemNameColloquial",
                    model_id: colloquial.id,
                    old_values: JSON.stringify(colloquial._auditOldValues),
                    new_values: JSON.stringify(colloquial.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(audit.req, data, audit.models);
            },

            beforeDestroy: (colloquial) => {
                colloquial._auditOldValues = { ...colloquial.dataValues };
            },

            afterDestroy: async (colloquial, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Delete",
                    model: "ItemNameColloquial",
                    model_id: colloquial.id,
                    old_values: JSON.stringify(colloquial._auditOldValues),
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
ItemNameColloquial.associate = (models) => {
    ItemNameColloquial.belongsTo(models.ItemName, {
        as: "item_name_detail",
        foreignKey: "inc",
        targetKey: "inc",
    });
};

module.exports = ItemNameColloquial;