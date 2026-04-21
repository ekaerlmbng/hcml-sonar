const { DataTypes } = require("sequelize")
const { sequelize } = require("../config/database")

const WorkflowMail = sequelize.define(
    "WorkflowMail",
    {
        wf_step_code: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        mail_template_code: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        key: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        to: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        timestamps: true,
        tableName: "workflow_mails",
        createdAt: "created_at",
        updatedAt: "updated_at",
    }
)

module.exports = WorkflowMail
