const models = require("../../../models")
const {sequelize} = require("../../../config/database");
const {detail} = require("../../requestPool/userFormService");
const axios = require("axios");
const sapConnection = require("../sapConnectionService");
const requestListService = require("../../requestPool/requestListService");
const catalougingFormService = require("../../requestPool/catalougingFormService");
const transactionLogService = require("../../transactionLogService");
const sapSyncTaskService = require("../sapSyncTaskService");
const sapSyncService = require("../sapSyncService");
const sapSyncLogService = require('../sapSyncLogService')

let errorMessage = []
exports.createMaterial = async (req, authData = {username:'', password:''}, sapSyncTask) => {
    errorMessage = []

    try {
        req.params.code = req.params.key
        const emcr = await requestListService.detail(req)

        if(!emcr){
            throw new Error("SAP Integration Error: Material Catalog not found!")
        }

        const connection = await sapConnection.getSapConnection('RESTFUL-SIMUL-HCML')
        const sap_sync_param = await models.SapSyncParam.findOne({
            where:{
                sap_sync_param: 'CREATE_MATERIAL_INPUT_MASTER',
            }
        })
        for(let i of emcr.emcr_items){
            if(i.status === "catalogued" || i.status === 'sap'){
                req.params.id = i.id
                const catMaterial = await detail(req)
                const createMaterial = {
                    result:null,
                    material_number:null,
                }

                if(!catMaterial.material_number){
                    const basicDataLevel = {
                        "MATERIAL_SHORTTEXT": catMaterial.cat_short_description,
                        "MATERIAL_TYPE": catMaterial.cat_material_type,
                        "MAT_GROUP": catMaterial.cat_material_group,
                        "UOM": catMaterial.cat_uom,
                        "OLD_MAT_NO": catMaterial.old_material_number ?? null,
                        "BATCH_MGMT": (catMaterial.batch_management === "YES") ? "X" : "",
                        "MANUF_PROF": "MPN1"
                    }

                    const itPlant = buildItPlant(catMaterial.cat_plants, catMaterial.cat_valuations)
                    const itAttchments = buildItAttachment(req, catMaterial.cat_attachments)
                    const itMatchar = buildItMatChar(catMaterial.cat_item_value)
                    const itSloc = buildItSloc(catMaterial.cat_locations)
                    const poText = buildPOText(catMaterial.cat_po_horizontal)
                    const url = `http://${connection.ashost}:${connection.saprouter}/${sap_sync_param.source}?sap-client=300`

                    const resultMaterial = await axios.post(
                        url,
                        {
                            lv_basicdata: basicDataLevel,
                            IT_PLANT: itPlant,
                            IT_SLOC: itSloc,
                            IT_POTEXT: poText,
                            IT_ATTACHMENT: itAttchments,
                            IT_MATCHAR: itMatchar,
                        },
                        {
                            auth:{
                                username:authData.username,
                                password:authData.password,
                            },
                            headers: {
                                "Content-Type": "application/json",
                                "Accept": "application/json",
                            }
                        }
                    ).catch(async (err) => {
                        if (err.status === 401) {
                            err.message = "Invalid username or password for SAP Account"
                        }

                        return {
                            data: {
                                MESSAGES: {
                                    RESULT: "E",
                                    RETURNMESSAGES:err.response?.data?.MESSAGES.RETURNMESSAGES || err.message
                                }
                            }
                        };
                    })

                    if(resultMaterial.data["MESSAGES"]["RESULT"] === "S") {
                        req.body = {
                            sap_sync_task: sapSyncTask.id,
                            type: (resultMaterial.data.MESSAGES.RESULT === 'S') ? 'success' : "failed",
                            message: JSON.stringify(resultMaterial.data.MESSAGES.RETURNMESSAGES)
                        }
                        await sapSyncLogService.create(req)

                        req.params.mcr_item_code = i.mcr_item_code
                        req.body.material_number = resultMaterial.data["DATA"]
                        req.body.status = "sap"
                        await catalougingFormService.updateMaterialNumber(req)
                        createMaterial.material_number = resultMaterial.data["DATA"]
                        createMaterial.result = "S"
                    } else {
                        errorMessage.push(resultMaterial.data.MESSAGES.RETURNMESSAGES)
                        errorMessage.push(`Payload Material Master : ${JSON.stringify({
                            lv_basicdata: basicDataLevel,
                            IT_PLANT: itPlant,
                            IT_SLOC: itSloc,
                            IT_POTEXT: poText,
                            IT_ATTACHMENT: itAttchments,
                        })}`)
                    }
                } else if(catMaterial.material_number){
                    createMPN.material_number = catMaterial.material_number
                    createMPN.result = "S"
                }

                // Create Manufacture and AMPL
                if(createMaterial.result === "S"){
                    for(let i of catMaterial.cat_manufacturers){
                        await createMPN(req, i, connection, createMaterial.material_number, catMaterial.cat_material_group, authData, sapSyncTask)
                    }
                }

                if(errorMessage.length === 0){
                    await catalougingFormService.cloneData(req, i.id)
                }
            }
        }

        if(errorMessage.length > 0){
            throw new Error("SAP Integration Error: " + errorMessage.join(", "))
        }

        return true
    } catch (error) {
        throw new Error(error.message)
    }
}

async function createMPN(req, manufacturer, connection, material_number, material_group, authData, sapSyncTask) {
    const sap_sync_param = await models.SapSyncParam.findOne({
        where:{
            sap_sync_param: 'CREATE_MATERIAL_INPUT_MPN',
        }
    })

    const createMPN = {
        result:null,
        mpnNumber:null
    }

    if(!manufacturer.mpn_number){
        const url = `http://${connection.ashost}:${connection.saprouter}/${sap_sync_param.source}?sap-client=${connection.client}`

        const body = {
            "INTERNAL_MATERIAL": material_number,
            "MATERIALTYPE": "HCMP",
            "MAT_GROUP": material_group,
            "MFR_PART_NO": manufacturer.manufacture_part_number ?? manufacturer.manufacture_ref,
            "MANUFACTURER": manufacturer.manufacture
        }
        const resultMPN = await axios.post(
            url,
            body,
            {
                auth:{
                    username:authData.username,
                    password:authData.password,
                },
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                }
            }
        ).catch(err => {
            return {
                data: {
                    MESSAGES: {
                        RESULT: "E",
                        RETURNMESSAGES:err.response?.data?.MESSAGES.RETURNMESSAGES || err.message
                    }
                }
            };
        })

        if(resultMPN.data["MESSAGES"]["RESULT"] === "S" && !resultMPN.data["DATA"].startsWith("0")) {
            req.params.id = manufacturer.id
            req.body.mpn_number = resultMPN.data["DATA"]
            await catalougingFormService.updateMpnNumber(req)

            req.body = {
                sap_sync_task: sapSyncTask.id,
                type: (resultMPN.data.MESSAGES.RESULT === 'S') ? 'success' : "failed",
                message: (resultMPN.data.MESSAGES.RESULT === 'S') ? 'success create mpn' : JSON.stringify(resultMPN.data.RETURNMESSAGES)
            }
            await sapSyncLogService.create(req)

            createMPN.mpnNumber = resultMPN.data["DATA"]
            createMPN.result = "S"
        } else {
            errorMessage.push(resultMPN.data.MESSAGES.RETURNMESSAGES)
            errorMessage.push(`Payload Material MPN : ${JSON.stringify(body)}`)
        }
        if(createMPN.result === "S"){
            await createAMPL(req, manufacturer, connection, createMPN.mpnNumber, material_group, authData, sapSyncTask)
        }
    } else if(manufacturer.mpn_number){
        createMPN.mpnNumber = manufacturer.mpn_number
        createMPN.result = "S"
    }

    return true
}

async function createAMPL(req, manufacturer, connection, mpn_number, material_group, authData, sapSyncTask) {
    const sap_sync_param = await models.SapSyncParam.findOne({
        where:{
            sap_sync_param: 'CREATE_MATERIAL_INPUT_AMPL',
        }
    })

    const url = `http://${connection.ashost}:${connection.saprouter}/${sap_sync_param.source}//?sap-client=${connection.client}`
    const resultAMPL = await axios.post(
        url,
        {
            "MATERIAL_NUMBER" : mpn_number,
            "MANUFACTURER": manufacturer.manufacture,
            "PLANT" : "PMDR",
            "VALID_FROM": formatDate(manufacturer.valid_from),
            "VALID_TO": formatDate(manufacturer.valid_to)
        },
        {
            auth:{
                username:authData.username,
                password:authData.password,
            },
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json",
            }
        }
    ).catch(err => {
        return {
            data:{
                RESULT: "E",
                RETURNMESSAGES: err.response?.data?.RETURNMESSAGES || err.message
            }
        };
    })

    if(resultAMPL.data.RESULT === 'E'){
        errorMessage.push(resultAMPL.data.RETURNMESSAGES)
        errorMessage.push(`Payload Material AMPL : ${JSON.stringify({
            "MATERIAL_NUMBER" : mpn_number,
            "MANUFACTURER": manufacturer.manufacture,
            "PLANT" : "PMDR",
            "VALID_FROM": formatDate(manufacturer.valid_from),
            "VALID_TO": formatDate(manufacturer.valid_to)
        })}`)
    } else {
        req.body = {
            sap_sync_task: sapSyncTask.id,
            type: (resultAMPL.data.RESULT === 'S') ? 'success' : "failed",
            message: (resultAMPL.data.RESULT === 'S') ? 'success create ampl' : JSON.stringify(resultAMPL.data.RETURNMESSAGES)
        }
        await sapSyncLogService.create(req)

        req.params.id = manufacturer.id
        req.body.mpn_number = mpn_number
        await catalougingFormService.updateMpnNumber(req)
    }

    return true
}

function buildItPlant(catPlants, catValuations) {
    return catPlants.map(plant => {

        const valuation = catValuations?.find(
            v => v.valuation_area === plant.plant
        );

        const stockClassMap = {
            Critical: "C",
            Insurance: "I"
        };

        return {
            PLANT: plant.plant,
            PROFIT_CENTER: plant.profit_center,
            PURCH_GROUP: plant.pur_group,
            MRP_TYPE: plant.mrp_type,
            REORDER_POINT: plant.reorder_point,
            MAX_LEVEL: plant.max_stock,
            FORECAST_MODEL: plant.forecast_model,
            HIST_PERIOD: plant.hitorical_period,
            PLANNED_DLV : plant.planned_delivery,
            GR_TIME : plant.gr_time,

            VAL_CLASS: valuation?.valuation_class || '',
            VAL_CAT: valuation?.valuation_category || '',
            MOVING_PR: valuation?.moving_price || '',
            VAL_TYPE: valuation?.valuation_type || '',
            STOCK_CLASS: stockClassMap[valuation?.stock_class] || '',

            CURRENCY: "USD",
            LOT_SIZE: plant.lot_size,
            MIN_SAFETY_STOCK: plant.reorder_point,
            MRP_CONTROLLER: plant.mrp_controller,
        };
    });
}

function buildItSloc(catLocations) {
    return catLocations
        .map(loc => {
            if (!loc.plant_location) return null;

            const [plant, sloc] = loc.plant_location.split("-");

            if (!plant || !sloc) return null;

            return {
                PLANT: plant,
                SLOC: sloc
            };
        })
        .filter(Boolean);
}

function buildPOText(longDescription) {
    const maxLength = 132;
    const result = [];

    // Pisahkan berdasarkan newline dulu
    const paragraphs = longDescription.split(/\r?\n/);

    for (const paragraph of paragraphs) {
        // Kalau baris kosong (enter doang)
        if (paragraph.trim() === "") {
            result.push({ VALUE: "" });
            continue;
        }

        const words = paragraph.trim().split(/\s+/);
        let currentLine = "";

        for (const word of words) {
            const testLine = currentLine
                ? currentLine + " " + word
                : word;

            if (testLine.length <= maxLength) {
                currentLine = testLine;
            } else {
                result.push({ VALUE: currentLine });
                currentLine = word;
            }
        }

        if (currentLine) {
            result.push({ VALUE: currentLine });
        }
    }

    return result;
}

function buildPOTextLong(longDescription) {
    const maxLength = 132;
    const result = [];

    let text = longDescription.trim();

    while (text.length > 0) {
        result.push({
            VALUE: text.substring(0, maxLength)
        });
        text = text.substring(maxLength);
    }

    return result;
}

function formatDate(dateString) {
    const [year, month, day] = dateString.split("-");
    return `${year}${month}${day}`;
}

function buildItAttachment(req, catAttachments) {
    if (!Array.isArray(catAttachments)) return [];

    const baseUrl = `${req.protocol}://${req.get("host")}`;

    return catAttachments
        .map(att => {
            if (!att.file_path) return null;

            const cleanPath = att.file_path.replace(/\\/g, "/");

            return {
                FILE_NAME: att.file_name,
                FILE_URL: `${baseUrl}/${cleanPath}`
            };
        })
        .filter(Boolean);
}

function buildItMatChar(catItemValues) {
    return catItemValues.map(item => {
            if (!item.cinv_code || item.view === "unchecked") return null;

            const cls = item.characteristic_item_name?.inc;
            const char = item.characteristic_item_name?.characteristic_code;
            const value = item.char_item_value?.characteristic_value;

            if (!cls || !char || !value) return null;

            return {
                CLASS: cls,
                CHARACTERISTIC: char,
                CHARACTERISTIC_VALUE: value
            };
        })
        .filter(Boolean);
}