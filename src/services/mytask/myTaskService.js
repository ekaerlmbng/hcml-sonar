const {Op, where} = require("sequelize")
const models = require("../../models")
const pagination = require("../../utils/pagination")
const {sequelize} = require("../../config/database")
const userService = require("../userService")
const otherDB = require("../../utils/otherDB")
const {receipt} = require("../generalSettings/workflowApproval/scripts/insertIntoTransactionLog");
const moment = require("moment");

exports.listMyTask = async (req) => {
    const {order_number, description} = req.query
    const user = req.user

    const roles = await models.UserHasRole.findAll({
        where: {user_code: user.user_code},
    })

    const roleCodes = roles.map((role) => role.role_code)
    // const positionID = req.user.position_id
    const userCode = user.user_code
    const whereClause = {}

    if (order_number) {
        whereClause.order_number = order_number
    }

    if (description) {
        whereClause.description = {[Op.iLike]: `%${description}%`}
    }

    whereClause.status = "processing"

    const query = {
        where: whereClause,
        include: [
            {
                model: models.User,
                as: "created_by_user",
            },
            {
                model: models.User,
                as: "ordered_for_user",
            },
        ],
    }
    const order = await models.Order.findAll(query)
    let orderCode = []
    for(let i of order){
        if(i.approval_level === 'head_of_department'){
            const userHCML = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "id"=$1`, process.env.DB_PMD, [i.ordered_for])
            if(userHCML){
                const approverEmail = userHCML[0].approver1email.split('; ')
                for(let j of approverEmail){
                    const getUserfromPostitionPMD = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "email"=$1`, process.env.DB_PMD, [j])
                    if(getUserfromPostitionPMD){
                        if(getUserfromPostitionPMD[0].id === user.user_code){
                            orderCode.push(i.order_code)
                        }
                    }
                }
            }
        } else if(i.approval_level === 'creator'){
            if(i.created_by === user.user_code){
                orderCode.push(i.order_code)
            }
        } else if(i.approval_level === 'receiver'){
            const recipient = JSON.parse(i.recipient)
            for(let j of recipient) {
                if (j.value === userCode) {
                    orderCode.push(i.order_code)
                }
            }
        } else {
            if(roleCodes.includes(i.approval_level)){
                orderCode.push(i.order_code)
            }
        }
    }

    const delegation = await otherDB.getOtherDB(`SELECT * FROM public.authority WHERE "delegationId"=$1 AND ("startDate" <= to_timestamp($2 / 1000) AND "endDate" >= to_timestamp($3 / 1000))`, process.env.DB_PMD, [user.user_code, moment.now(), moment.now()])

    let orderDelegation = null
    if(delegation){
        orderDelegation = await anotherUserTask(delegation, req)
    }

    if(orderDelegation){
        orderCode = orderCode.concat(orderDelegation)
    }

    const queryFinal = {
        where: {order_code: {[Op.in]: orderCode}},
        include: [
            {
                model: models.User,
                as: "created_by_user",
            }, {
                model: models.User,
                as: "ordered_for_user",
            },
        ],
        order: [["updated_at", "DESC"]]
    }
    const data = await pagination(models.Order, queryFinal, req)

    return data
}

exports.listMyTaskExpediting = async (req) => {
    const {expediting_number} = req.query
    const user = req.user
    const roles = await models.UserHasRole.findAll({
        where: {user_code: user.user_code},
    })
    const roleCodes = roles.map((role) => role.role_code)
    const userCode = user.user_code

    const whereClause = {}
    if (expediting_number) {
        whereClause.expediting_number = expediting_number
    }

    whereClause.status = "processing"

    const query = {
        where: whereClause,
        include: [
            {
                model: models.User,
                as: "created_by_expediting",
            },
        ],
    }
    const expediting = await models.Expediting.findAll(query)
    let expeditingCode = []
    for(let i of expediting){
        if(i.approval_level === 'head_of_department'){
            const userHCML = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "id"=$1`, process.env.DB_PMD, [i.ordered_for])
            if(userHCML){
                const approverEmail = userHCML[0].approver1email.split('; ')
                for(let j of approverEmail){
                    const getUserfromPostitionPMD = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "email"=$1`, process.env.DB_PMD, [j])
                    if(getUserfromPostitionPMD){
                        if(getUserfromPostitionPMD[0].id === user.user_code){
                            expeditingCode.push(i.expediting_number)
                        }
                    }
                }
            }
        } else if(i.approval_level === 'vendor'){
            if(i.created_by === user.user_code){
                expeditingCode.push(i.expediting_number)
            }
        } else if(i.approval_level === 'receiver'){
            const recipient = JSON.parse(i.recipient)
            for(let j of recipient) {
                if (j.value === userCode) {
                    expeditingCode.push(i.expediting_number)
                }
            }
        } else {
            if(roleCodes.includes(i.approval_level)){
                expeditingCode.push(i.expediting_number)
            }
        }
    }

    const delegation = await otherDB.getOtherDB(`SELECT * FROM public.authority WHERE "delegationId"=$1 AND ("startDate" <= to_timestamp($2 / 1000) AND "endDate" >= to_timestamp($3 / 1000))`, process.env.DB_PMD, [user.user_code, moment.now(), moment.now()])

    let expeditingDelegation = null
    if(delegation){
        expeditingDelegation = await anotherExpeditingTask(delegation)
    }

    if(expeditingDelegation){
        expeditingCode = expeditingCode.concat(expeditingDelegation)
    }

    const queryFinal = {
        where: {expediting_number: {[Op.in]: expeditingCode}},
        include: [
            {
                model: models.User,
                as: "created_by_expediting",
            },
        ],
        order: [["updated_at", "DESC"]]
    }
    const data = await pagination(models.Expediting, queryFinal, req)

    return data
}

exports.listMyTaskMCR = async (req) => {
    const {mcr_code, subject} = req.query
    const user = req.user

    const roles = await models.UserHasRole.findAll({
        where: {user_code: user.user_code},
    })

    const roleCodes = roles.map((role) => role.role_code)

    const userCode = user.user_code
    const whereClause = {}

    if (mcr_code) {
        whereClause.mcr_code = mcr_code
    }

    if (subject) {
        whereClause.subject = {[Op.iLike]: `%${subject}%`}
    }

    const query = {
        where: whereClause,
        include: [
            {
                model: models.User,
                as: "request_for_detail",
            },
        ],
    }

    const mcr = await models.Emcr.findAll(query)

    let mcrCode = []
    for(let i of mcr){
        if(i.status === 'head'){
            const userHCML = await otherDB.getOtherDB(`SELECT * FROM public.approver_profiles WHERE "employee_id"=$1`, process.env.DB_PMD, [i.request_for])
            if(userHCML){
                const approverEmail = userHCML[0].level_1_email.split('; ')
                for(let j of approverEmail){
                    const getUserfromPostitionPMD = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "email"=$1`, process.env.DB_PMD, [j])
                    if(getUserfromPostitionPMD){
                        if(getUserfromPostitionPMD[0].id === user.user_code){
                            mcrCode.push(i.mcr_code)
                        }
                    }
                }
            }
        } else if(i.status === 'vp'){
            const userHCML = await otherDB.getOtherDB(`SELECT * FROM public.approver_profiles WHERE "employee_id"=$1`, process.env.DB_PMD, [i.request_for])
            if(userHCML){
                const approverEmail = (userHCML[0].level_3 === '80000000') ? userHCML[0].level_2_email.split('; ') : userHCML[0].level_3_email.split('; ')
                for(let j of approverEmail){
                    const getUserfromPostitionPMD = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "email"=$1`, process.env.DB_PMD, [j])
                    if (getUserfromPostitionPMD) {
                        if (getUserfromPostitionPMD[0].id === user.user_code) {
                            mcrCode.push(i.mcr_code)
                        }
                    }
                }
            }
        } else if(i.status === 'requestor'){
            if(i.created_by === user.user_code){
                mcrCode.push(i.mcr_code)
            }
        } else if(i.status === 'cataloguer'){
            if(roleCodes.includes(i.status)){
                mcrCode.push(i.mcr_code)
            }
        }
    }

    const delegation = await otherDB.getOtherDB(`SELECT * FROM public.authority WHERE "delegationId"=$1 AND ("startDate" <= to_timestamp($2 / 1000) AND "endDate" >= to_timestamp($3 / 1000))`, process.env.DB_PMD, [user.user_code, moment.now(), moment.now()])

    let mcrDelegation = null
    if(delegation){
        mcrDelegation = await anotherUserTaskMCR(delegation, req)
    }

    if(mcrDelegation){
        mcrCode = mcrCode.concat(mcrDelegation)
    }

    const queryFinal = {
        where: {mcr_code: {[Op.in]: mcrCode}},
        include: [
            {
                model: models.User,
                as: "request_for_detail",
                attributes: { exclude: ['password'] }
            },
            {
                model: models.User,
                as: "created_by_detail",
                attributes: { exclude: ['password'] }
            },
        ],
        order: [["updated_at", "DESC"]]
    }
    return await pagination(models.Emcr, queryFinal, req)
}

const anotherUserTask = async (delegation) => {
    let orderDelegation = []
    for (let i of delegation) {
        const user_code = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "positionId"=$1`, process.env.DB_PMD, [i.id])

        const user = await models.User.findOne({
            where:{user_code:user_code[0].id}
        })

        const roles = await models.UserHasRole.findAll({
            where: {user_code: user.user_code},
        })

        const roleCodes = roles.map((role) => role.role_code)
        const positionID = user.position_id
        const userCode = user.user_code
        const whereClause = {}
        whereClause.status = "processing"

        const query = {
            where: whereClause,
            include: [
                {
                    model: models.User,
                    as: "created_by_user",
                },
                {
                    model: models.User,
                    as: "ordered_for_user",
                },
            ],
        }
        const order = await models.Order.findAll(query)

        for(let i of order){
            if(i.approval_level === 'head_of_department'){
                const userHCML = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "id"=$1`, process.env.DB_PMD, [i.ordered_for])
                if (userHCML) {
                    const approverEmail =  userHCML[0].approver1email.split('; ')
                    for(let j of approverEmail){
                        const getUserfromPostitionPMD = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "email"=$1`, process.env.DB_PMD, [j])
                        if(getUserfromPostitionPMD){
                            if(getUserfromPostitionPMD[0].id === user.user_code){
                                orderDelegation.push(i.order_code)
                            }
                        }
                    }
                }
            } else if(i.approval_level === 'creator'){
                if(i.created_by === user.user_code){
                    orderDelegation.push(i.order_code)
                }
            } else if(i.approval_level === 'receiver'){
                const recipient = JSON.parse(i.recipient)
                for(let j of recipient) {
                    if (j.value === userCode) {
                        orderDelegation.push(i.order_code)
                    }
                }
            } else {
                if(roleCodes.includes(i.approval_level)){
                    orderDelegation.push(i.order_code)
                }
            }
        }
    }

    return orderDelegation
}

const anotherUserTaskMCR = async (delegation, req) => {
    const {mcr_code, subject} = req.query

    const whereClause = {}

    if (mcr_code) {
        whereClause.mcr_code = mcr_code
    }

    if (subject) {
        whereClause.subject = {[Op.iLike]: `%${subject}%`}
    }

    let mcrDelegation = []
    for (let i of delegation) {
        const user_code = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "positionId"=$1`, process.env.DB_PMD, [i.id])
        const user = await models.User.findOne({
            where:{user_code:user_code[0].id}
        })

        const roles = await models.UserHasRole.findAll({
            where: {user_code: user.user_code},
        })

        const whereClause = {}

        const query = {
            where: whereClause,
            include: [
                {
                    model: models.User,
                    as: "request_for_detail",
                },
            ],
        }
        const emcr = await models.Emcr.findAll(query)

        for(let j of emcr){
            if(j.status === 'head'){
                const userHCML = await otherDB.getOtherDB(`SELECT * FROM public.approver_profiles WHERE "employee_id"=$1`, process.env.DB_PMD, [j.request_for])
                if(userHCML){
                    const approverEmail = userHCML[0].level_1_email.split('; ')
                    for(let k of approverEmail){
                        const getUserfromPostitionPMD = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "email"=$1`, process.env.DB_PMD, [k])
                        if(getUserfromPostitionPMD){
                            if(getUserfromPostitionPMD[0].id === user.user_code){
                                mcrDelegation.push(j.mcr_code)
                            }
                        }
                    }
                }
            } else if(j.status === 'vp'){
                const userHCML = await otherDB.getOtherDB(`SELECT * FROM public.approver_profiles WHERE "employee_id"=$1`, process.env.DB_PMD, [j.request_for])
                if(userHCML){
                    const approverEmail = (userHCML[0].level_3 === '80000000') ? userHCML[0].level_2_email.split('; ') : userHCML[0].level_3_email.split('; ')
                    for(let k of approverEmail){
                        const getUserfromPostitionPMD = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "email"=$1`, process.env.DB_PMD, [k])
                        if (getUserfromPostitionPMD) {
                            if (getUserfromPostitionPMD[0].id === user.user_code) {
                                mcrDelegation.push(j.mcr_code)
                            }
                        }
                    }
                }
            } else if(i.status === 'requestor'){
                if(i.created_by === user.user_code){
                    mcrDelegation.push(j.mcr_code)
                }
            } else if(i.status === 'catalouger'){
                if(i.request_for === user.user_code){
                    mcrDelegation.push(j.mcr_code)
                }
            }
        }
    }

    return mcrDelegation
}

const anotherExpeditingTask = async (delegation) => {
    let expeditingDelegation = []
    for (let i of delegation) {
        const user_code = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "positionId"=$1`, process.env.DB_PMD, [i.id])

        const user = await models.User.findOne({
            where:{user_code:user_code[0].id}
        })

        const roles = await models.UserHasRole.findAll({
            where: {user_code: user.user_code},
        })

        const roleCodes = roles.map((role) => role.role_code)
        const positionID = user.position_id
        const userCode = user.user_code
        const whereClause = {}
        whereClause.status = "processing"

        const query = {
            where: whereClause,
            include: [
                {
                    model: models.User,
                    as: "created_by_expediting",
                },
            ],
        }
        const expediting = await models.Expediting.findAll(query)

        for(let i of expediting){
            if(i.approval_level === 'head_of_department'){
                const userHCML = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "id"=$1`, process.env.DB_PMD, [i.ordered_for])
                if (userHCML) {
                    const approverEmail =  userHCML[0].approver1email.split('; ')
                    for(let j of approverEmail){
                        const getUserfromPostitionPMD = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "email"=$1`, process.env.DB_PMD, [j])
                        if(getUserfromPostitionPMD){
                            if(getUserfromPostitionPMD[0].id === user.user_code){
                                expeditingDelegation.push(i.expediting_number)
                            }
                        }
                    }
                }
            } else if(i.approval_level === 'vendor'){
                if(i.created_by === user.user_code){
                    expeditingDelegation.push(i.expediting_number)
                }
            } else if(i.approval_level === 'receiver'){
                const recipient = JSON.parse(i.recipient)
                for(let j of recipient) {
                    if (j.value === userCode) {
                        expeditingDelegation.push(i.expediting_number)
                    }
                }
            } else {
                if(roleCodes.includes(i.approval_level)){
                    expeditingDelegation.push(i.expediting_number)
                }
            }
        }
    }

    return expeditingDelegation
}