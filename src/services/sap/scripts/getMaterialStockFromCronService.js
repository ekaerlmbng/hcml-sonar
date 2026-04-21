const models = require("../../../models");
const { sequelize } = require("../../../config/database");
const transactionLogService = require("../../transactionLogService");
const otherDB = require("../../../utils/otherDB");

function chunkArray(arr, size) {
    const result = [];
    for (let i = 0; i < arr.length; i += size) {
        result.push(arr.slice(i, i + size));
    }
    return result;
}

exports.getMaterialStock = async (req) => {
    console.log("get material stock start");

    try {
        const dataEuPlantsValuation = await otherDB.getOtherDB(
            `SELECT * FROM public.inv_material_stocks WHERE "valuation_type"='A-NEW'`,
            process.env.DB_MATERIAL
        );

        if(dataEuPlantsValuation.length > 0){
            const batches = chunkArray(dataEuPlantsValuation, 1000);
            let batchIndex = 1;

            for (const batch of batches) {
                const transaction = await sequelize.transaction();
                try {
                    for (const c of batch) {
                        const eu_location_code = `${c.material_number}-${c.plant}-${c.location}`;
                        const checkEuLocation = await models.EuLocation.findOne({
                            where: { eu_location_code: eu_location_code },
                        });
                        if(checkEuLocation){
                            const sohPending = checkEuLocation ? checkEuLocation.soh_pending : 0;
                            const soh = Number(c.stock) === 0 ? 0 : Number(c.stock) - Number(sohPending);
                            const selisihQty = Number(c.stock) - Number(checkEuLocation.soh_pending) - Number(checkEuLocation.soh);
                            if(checkEuLocation.soh != soh){
                                await models.EuLocation.update(
                                    {
                                        soh: soh,
                                        soh_sap: Number(c.stock),
                                    },
                                    {
                                        where: { eu_location_code: eu_location_code },
                                    },
                                    { transaction, req, models }
                                );

                                // Insert into transaction log for history material
                                const jsonData = {
                                    soh: soh,
                                    receipt_qty:selisihQty,
                                    plant_location: `${c.plant}-${c.location}`,
                                    category: "Inventory",
                                };

                                req.body = {
                                    log_code: "HM",
                                    log_type: "material_movement",
                                    log_key: c.material_number,
                                    message: "The stock has been successfully updated through integration with SAP. (SOH SAP - SOH Pending)",
                                    note: "stock update",
                                    result: "update",
                                    data: JSON.stringify(jsonData),
                                };

                                await transactionLogService.create(req);
                            }
                        }
                    }
                    await transaction.commit();
                    console.log(`Batch ${batchIndex} committed (${batch.length} rows)`);
                } catch (err) {
                    await transaction.rollback();
                    console.error(`Batch ${batchIndex} rolled back:`, err.message);
                    throw err;
                }
                batchIndex++;
            }
        }

        console.log("get material stock end");
    } catch (error) {
        throw new Error(error.message);
    }
};
