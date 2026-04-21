const { Client } = require("node-rfc")
const sapConnection = require("./sapConnectionService")
const sapSync = require("./sapSyncService")
const sapSyncParam = require("./sapSyncParamService")
const sapSyncParamMapping = require("./sapSyncParamMappingService")
const sapSyncLogService = require("./sapSyncLogService")
const fetchSAP = require("../../utils/fetchSAP")
const getFileFTP = require("../../utils/getFileFTP")
const formattedDate = require("../../utils/formatedDate")
const moment = require("moment")
const models = require('../../models')

exports.execute = async (req, authSapData = { username: "", password: "" }) => {
    const connection = await sapConnection.getSapConnection()
    const sync = await sapSync.getSapSync(req.params.sap_sync)
    const paramInput = await sapSyncParam.getSapSyncParam(req.params.sap_sync, "input")
    const sapConfig = {
        user: authSapData.username ? authSapData.username : connection.username,
        passwd: authSapData.password ? authSapData.password: connection.password,
        ashost: connection.ashost,
        sysnr: connection.sysnr,
        client: connection.client,
        // saprouter: connection.saprouter
    }

    const client = new Client(sapConfig)
    try {
        await client.open()
        if (sync.function_type === "script") {
            // Kalau run script untuk call RFC
            const serviceFunction = sync.function.split("-")
            const module = require(`${serviceFunction[0]}`)
            await module[`${serviceFunction[1]}`](req, client)
        } else if (sync.function_type === "rfc") {
            // Kalau langsung call RFC
            // Setup parameters
            const rfcParams = {}
            paramInput.forEach((v) => {
                if (v.param_type == "input" && v.sap_ref !== "") {
                    // const yesterday = moment().subtract(1, 'days').format('YYYYMMDD');
                    const yesterday = ""
                    rfcParams[v.sap_ref] = v.sap_key == "now" ? yesterday : JSON.parse(v.sap_key)
                }
            })

            const result = await client.call(sync.function, rfcParams) 
            const paramOutput = await sapSyncParam.getSapSyncParam(req.params.sap_sync, "output")
            for (i of paramOutput) {
                const insert = []
                req.params.sap_sync_param = i.sap_sync_param
                syncParamMappingOutput = await sapSyncParamMapping.listSapSyncParamMapping(req)
                syncParamMappingOutput.data.forEach((mappingOutput, index) => {
                    let no = 0
                    for (const j of result[i.sap_ref]) {
                        let value = ""
                        if (mappingOutput.data_type == "table") {
                            if (mappingOutput.sap_column.includes("+")) {
                                for (let k in mappingOutput.sap_column.split("+")) {
                                    value += k == 0 ? `${j[mappingOutput.sap_column.split("+")[k]]}-` : j[mappingOutput.sap_column.split("+")[k]]
                                }
                            } else {
                                value = j[mappingOutput.sap_column] !== "" ? j[mappingOutput.sap_column] : null
                            }
                        } else if (mappingOutput.data_type == "hardcode") {
                            value = mappingOutput.sap_column
                        }
                        insert[no] = {
                            ...insert[no],
                            [mappingOutput.source_column]: value,
                        }
                        no++
                    }
                })
                for (const l of insert) {
                    req.body = l
                    const serviceFunction = i.source.split("-") // untuk misahin service dan function dari kolom source
                    const module = require(`${serviceFunction[0]}`)
                    await module[`${serviceFunction[1]}`](req)
                }
            }
        }

        return "success"
    } catch (err) {
        throw new Error(err.message)
    }
}

exports.executeRestful = async function(req, authSapData= { username: "", password: "" }, sapSyncTask = {}) {
    const connection = await sapConnection.getSapConnection('SIMUL-HCML')
    const sync = await sapSync.getSapSync(req.params.sap_sync)
    const paramInput = await sapSyncParam.getSapSyncParam(req.params.sap_sync, "input")
    try {
        if (sync.function_type === "restful_script") {
            // Kalau run script
            const serviceFunction = sync.function.split("-")
            const module = require(`${serviceFunction[0]}`)
            await module[`${serviceFunction[1]}`](req, authSapData, sapSyncTask)
        } else if (sync.function_type === "restful") {
            // Setup parameters
            const restfulParams = {}
            paramInput.forEach((v) => {
                if (v.param_type === "input" && v.sap_ref !== "") {
                    // const yesterday = moment().subtract(1, 'days').format('YYYYMMDD');
                    const yesterday = ""
                    if(v.sap_key === "now"){
                        restfulParams[v.sap_ref] = yesterday
                    } else if(v.sap_key === "X"){
                        restfulParams[v.sap_ref] = v.sap_key
                    } else {
                        restfulParams[v.sap_ref] = JSON.parse(v.sap_key)
                    }
                }
            })
            const result = await fetchSAP.postSAP(connection, sync.function, restfulParams, authSapData)

            const paramOutput = await sapSyncParam.getSapSyncParam(req.params.sap_sync, "output")
            for (let i of paramOutput) {
                let insert = []

                req.params.sap_sync_param = i.sap_sync_param
                let syncParamMappingOutput = await sapSyncParamMapping.listSapSyncParamMapping(req)
                syncParamMappingOutput.data.forEach((mappingOutput, index) => {
                    let no = 0
                    for (const j of result.DATA[i.sap_ref]) {
                        let value = ""
                        if (mappingOutput.data_type === "table") {
                            if (mappingOutput.sap_column.includes("+")) {
                                for (let k in mappingOutput.sap_column.split("+")) {
                                    value += k == 0 ? `${j[mappingOutput.sap_column.split("+")[k]]}-` : j[mappingOutput.sap_column.split("+")[k]]
                                }
                            } else {
                                value = j[mappingOutput.sap_column] !== "" ? j[mappingOutput.sap_column] : null
                            }
                        } else if (mappingOutput.data_type === "hardcode") {
                            value = mappingOutput.sap_column
                        }
                        insert[no] = {
                            ...insert[no],
                            [mappingOutput.source_column]: value,
                        }
                        no++
                    }
                })

                const serviceFunction = i.source.split("-") // untuk misahin service dan function dari kolom source
                const module = require(`${serviceFunction[0]}`)
                for (const l of insert) {
                    req.body = l
                    await module[`${serviceFunction[1]}`](req)
                }
            }
        }

        return "success"
    } catch (err) {
        throw new Error(err.message)
    }
}

exports.executeCSV = async function (req, authSapData = {username: "", password: ""}, sapSyncTask = {}) {
    try {
        const connection = await sapConnection.getSapConnection('FTP-HCML-DEV')
        const sync = await sapSync.getSapSync(req.params.sap_sync)

        if (sync.function_type === "csv_script") {
            const serviceFunction = sync.function.split("-")
            const module = require(`${serviceFunction[0]}`)
            await module[`${serviceFunction[1]}`](req, authSapData)
        } else {
            const paramInput = await sapSyncParam.getSapSyncParam(req.params.sap_sync, "input")

            const date = await formattedDate.getDate()
            const resultFTP = await getFileFTP.getData(connection,`${paramInput[0].sap_ref}-${date}.csv`, authSapData)

            let insert = []
            const paramOutput = await sapSyncParam.getSapSyncParam(req.params.sap_sync, "output")
            const mappingFunction = sync.function.split("-")
            const moduleMapping = require(`${mappingFunction[0]}`)
            const data = await moduleMapping[`${mappingFunction[1]}`](resultFTP)

            const BATCH_SIZE = 1000
            const batchedData = chunkArray(data, BATCH_SIZE)

            for (let i of paramOutput) {
                let no = 1;
                const serviceFunction = i.source.split("-")
                const module = require(`${serviceFunction[0]}`)
                for (const batch of batchedData) {
                    await module[`${serviceFunction[1]}`](req, batch)
                    console.log(`batch: ${no++} done`)
                }
            }
        }

        return "success"
    } catch (err) {
        throw new Error(err.message)
    }
}

function chunkArray(array, size) {
    const result = []
    for (let i = 0; i < array.length; i += size) {
        result.push(array.slice(i, i + size))
    }
    return result
}
