const sapSyncTask = require('../../../sap/sapSyncTaskService')
const generateCode = require('../../../../utils/generateCode')
const models = require("../../../../models");
const {sequelize} = require("../../../../config/database");
const {generateAlphaNumericCode} = require("../../../../utils/generateCode");
const {Op} = require("sequelize");

exports.updateMCRNumber = async (req, source) => {
    const transaction = await sequelize.transaction();

    try {
        // Ambil mcr_number terakhir
        const today = new Date();

        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');

        const datePrefix = `${year}${month}${day}`; // 20260218

        // Cari last data hari ini saja
        const lastData = await models.Emcr.findOne({
            where: {
                mcr_number: {
                    [Op.like]: `MCR${datePrefix}%`
                }
            },
            order: [['mcr_number', 'DESC']],
            transaction
        });

        let sequence = 1;

        if (lastData && lastData.mcr_number) {
            // Ambil 3 digit terakhir
            const lastSequence = parseInt(
                lastData.mcr_number.slice(-3),
                10
            );
            sequence = lastSequence + 1;
        }

        const mcr_number = `MCR${datePrefix}${String(sequence).padStart(3, '0')}`;

        // Update
        await models.Emcr.update(
            {
                mcr_number: mcr_number,
                updated_by: req.user.user_code,
            },
            {
                where: { mcr_code: source[0].mcr_code },
                transaction,
                auditContext: { req, models },
            }
        );

        await transaction.commit();
        return true;
    } catch (error) {
        await transaction.rollback();
        return false;
    }
};
