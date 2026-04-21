const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const auditService = require("../services/auditService");

const Nato = sequelize.define(
    "Nato",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            unique: true,
        },
        nsc: {
            type: DataTypes.STRING(255),
            allowNull: false,
            primaryKey: true,
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        definition_eng: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        definition_ind: {
            type: DataTypes.TEXT,
            allowNull: true,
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
        tableName: "nato",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",

        hooks: {
            afterCreate: async (nato, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Create",
                    model: "Nato",
                    model_id: nato.id,
                    old_values: "{}",
                    new_values: JSON.stringify(nato.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(audit.req, data, audit.models);
            },

            beforeUpdate: (nato) => {
                nato._auditOldValues = { ...nato._previousDataValues };
            },

            afterUpdate: async (nato, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Update",
                    model: "Nato",
                    model_id: nato.id,
                    old_values: JSON.stringify(nato._auditOldValues),
                    new_values: JSON.stringify(nato.toJSON()),
                    transaction: options.transaction,
                };

                await auditService.createAudit(audit.req, data, audit.models);
            },

            beforeDestroy: (nato) => {
                nato._auditOldValues = { ...nato.dataValues };
            },

            afterDestroy: async (nato, options) => {
                const audit = options.auditContext;
                if (!audit) return;

                const data = {
                    action: "Delete",
                    model: "Nato",
                    model_id: nato.id,
                    old_values: JSON.stringify(nato._auditOldValues),
                    new_values: "{}",
                    transaction: options.transaction,
                };

                await auditService.createAudit(audit.req, data, audit.models);
            },
        },
    }
);

// =========================
// ASSOCIATIONS
// =========================
Nato.associate = (models) => {
    // contoh jika nanti relasi
    // Nato.hasMany(models.Xxx, {
    //     foreignKey: "nsc",
    //     sourceKey: "nsc",
    //     as: "xxx",
    // });
};

module.exports = Nato;
