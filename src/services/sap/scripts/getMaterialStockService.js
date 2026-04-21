const models = require("../../../models")
const {sequelize} = require("../../../config/database");
const transactionLogService = require("../../transactionLogService");

exports.getMaterialStock = async (req, client) => {
    const dataStock = await client.call('ZA01_GET_MATERIAL_STOCK', []);

    const transaction = await sequelize.transaction()
    try {
        // Grouping, if only one get blank valuation else get BWTAR = A-NEW
        const groupedMatStock = Object.values(
            dataStock.ET_MATSTOCKLIST.reduce((acc, item) => {
                const key = item.MATNR_EXT+item.WERKS+item.LGORT;
                acc[key] = acc[key] || [];
                acc[key].push(item);
                return acc;
            }, {})
        ).flatMap(group => {
            if (group.length === 1) {
                return group[0]; // Only one, return it as-is
            }
            
            const selected = group.find(item => item.BWTAR === 'A-NEW'); // More than one, return only item with BWTAR === 'A-NEW'
            return selected ? selected : []; // If not found, skip
        });

        // Re-indexing
        const resultMatStock = groupedMatStock.map(item => ({
            eu_location_code: item.MATNR_EXT + '-' + item.WERKS + '-' + item.LGORT,
            stock: item.STOCK,
            material_number: item.MATNR_EXT,
            plant: item.WERKS, 
            location: item.LGORT, 
        }));

        // Insert into eu_locations for update stock
        for(const c of resultMatStock) {
            console.log("DDD", c.eu_location_code)
            const checkEuLocation = await models.EuLocation.findOne({
                where: {eu_location_code: c.eu_location_code}
            })
            const sohPending = checkEuLocation ? checkEuLocation.soh_pending : 0;
            const soh = Number(c.stock) == 0 ? 0 : Number(c.stock) - Number(sohPending)
            const selisihQty = Number(c.stock) - Number(sohPending) - Number(soh)
            await models.EuLocation.update(
                {
                    soh: soh,
                    soh_sap: Number(c.stock),
                }, 
                {
                    where: { eu_location_code: c.eu_location_code }
                }, 
                {transaction, req, models}
            );

            // Insert into transaction log for history material
            if (checkEuLocation && checkEuLocation.soh != soh) {
                const jsonData = {
                    soh: soh,
                    receipt_qty: selisihQty,
                    plant_location: c.plant + '-' + c.location,
                    category: 'Inventory'
                }
    
                req.body = {
                    log_code: 'HM',
                    log_type: 'material_movement',
                    log_key: c.material_number,
                    message: 'The stock has been successfully updated through integration with SAP. (SOH SAP - SOH Pending)',
                    note: 'stock update',
                    result: 'update',
                    data: JSON.stringify(jsonData)
                }
                await transactionLogService.create(req)
            }
        }

        await transaction.commit()
    } catch (error) {
        throw new Error(error.message)
    }
}