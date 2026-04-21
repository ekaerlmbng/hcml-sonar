const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")
const auditService = require("../services/auditService")

const MailCronjob = sequelize.define(
    "MailCronjob",
    {
        mail_template_code: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: "MailCronjob",
                key: "mail_template_code",
            }
        },
        source: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        to: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        status: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
        },
        message: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    },
    {
        timestamps: true,
        tableName: "mail_cronjobs",
        createdAt: "created_at",
        updatedAt: "updated_at",
    }
)

MailCronjob.associate = (models) => {
    MailCronjob.belongsTo(models.MailTemplate, {
        foreignKey: "mail_template_code",
        as: "mail_template",
    })
}

module.exports = MailCronjob
