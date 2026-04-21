const models = require("../../../models")
const {sequelize} = require("../../../config/database");
const transactionLogService = require("../../transactionLogService");
const sapConnection = require("../sapConnectionService");
const getFileFTP = require("../../../utils/getFileFTP");
const formattedDate = require("../../../utils/formatedDate");

exports.getMaterialStock = async (req, authSapData= {username: "", password: ""}) => {
    const transaction = await sequelize.transaction()

    try {
        const date = await formattedDate.getDate()
        const connection = await sapConnection.getSapConnection('FTP-HCML-DEV')

        const resultFTPMaterialStock = await getFileFTP.getData(connection, `MM-MATERIALSTOCK-${date}.csv`, authSapData)
        const materialStock = parsePipeCSV(resultFTPMaterialStock)

        // ===============================
        // 1️⃣ Grouping SAP Data
        // ===============================
        const grouped = Object.values(
            materialStock.reduce((acc, item) => {
                const key = item.MATNR_EXT + item.WERKS + item.LGORT
                acc[key] = acc[key] || []
                acc[key].push(item)
                return acc
            }, {})
        ).flatMap(group => {
            if (group.length === 1) return group[0]
            return group.find(x => x.BWTAR === 'A-NEW') || []
        })

        const resultMatStock = grouped.map(item => ({
            eu_location_code: `${item.MATNR_EXT}-${item.WERKS}-${item.LGORT}`,
            material_number: item.MATNR_EXT,
            plant: item.WERKS,
            location: item.LGORT,
            stockRaw: item.STOCK
        }))

        if (!resultMatStock.length) {
            await transaction.commit()
            return
        }

        // ===============================
        // 2️⃣ Ambil Semua EuLocation Sekali
        // ===============================
        const codes = resultMatStock.map(x => x.eu_location_code)

        const existingLocations = await models.EuLocation.findAll({
            where: { eu_location_code: codes },
            transaction
        })

        const locationMap = {}
        existingLocations.forEach(loc => {
            locationMap[loc.eu_location_code] = loc
        })

        // ===============================
        // 3️⃣ Prepare Update Payload
        // ===============================
        const updatePayload = []

        for (const c of resultMatStock) {

            const dbLoc = locationMap[c.eu_location_code]
            if (!dbLoc) continue // skip kalau tidak ada

            const stock = c.stockRaw
                ? parseFloat(c.stockRaw.replace(/\./g, '').replace(',', '.')) || 0
                : 0

            const sohPending = Number(dbLoc.soh_pending) || 0
            const soh = stock === 0 ? 0 : stock - sohPending

            updatePayload.push({
                eu_location_code: c.eu_location_code,
                soh,
                soh_sap: stock
            })
        }

        if (!updatePayload.length) {
            await transaction.commit()
            return
        }

        // ===============================
        // 4️⃣ Bulk Update Batch
        // ===============================
        const chunkSize = 1000

        for (let i = 0; i < updatePayload.length; i += chunkSize) {

            const chunk = updatePayload.slice(i, i + chunkSize)

            const casesSoh = chunk.map(
                item => `WHEN '${item.eu_location_code}' THEN ${item.soh}`
            ).join(' ')

            const casesSohSap = chunk.map(
                item => `WHEN '${item.eu_location_code}' THEN ${item.soh_sap}`
            ).join(' ')

            const codeList = chunk.map(
                item => `'${item.eu_location_code}'`
            ).join(',')

            await sequelize.query(`
                UPDATE eu_locations
                SET
                    soh = CASE eu_location_code ${casesSoh} END,
                    soh_sap = CASE eu_location_code ${casesSohSap} END
                WHERE eu_location_code IN (${codeList})
            `, { transaction })

            console.log(`Batch ${i / chunkSize + 1} done`)
        }
        await transaction.commit()
    } catch (error) {
        await transaction.rollback()
        throw error
    }
}
function parsePipeCSV(rows) {
    const headers = rows[0].split('|');

    return rows.slice(1).map(row => {
        const values = row.split('|');
        const obj = {};

        headers.forEach((header, index) => {
            obj[header] = values[index] || "";
        });

        return obj;
    });
}