const models = require("../../../models")
const {sequelize} = require("../../../config/database");
const {DataTypes, Op} = require("sequelize");
const moment = require("moment");
const transactionLogService = require("../../transactionLogService");
const orderService = require("../../order/orderService");
const expeditingService = require("../../expediting/expeditingService");
const randomString = require("../../library/randomString")
const notificationService = require("../../dashboard/notificationService")
const sendMail = require("../../../utils/sendMail")
const otherDB = require("../../../utils/otherDB");
const userService = require("../../userService");

async function start(req, key) {
    const workflow = await models.Workflow.findByPk(req.body.workflow_code, {
        include:[
            {
                model: models.WorkflowCondition,
                as:'conditions',
                include:[
                    {
                        model: models.WorkflowConditionParam,
                        as:'params',
                        include:[
                            {
                                model: models.WorkflowConditionParamValue,
                                as:'values',
                            },
                        ],
                    }
                ],
            }
        ],
        order: [
            [{ model: models.WorkflowCondition, as: 'conditions' }, { model: models.WorkflowConditionParam, as: 'params' }, { model: models.WorkflowConditionParamValue, as: 'values' }, 'id', 'ASC'],
        ],
    })

    let result = []
    let index = 0
    let workflowCondition = {}

    do {
        let condition = ""
        let type = ""
        let indexParam = 0
        for (let i of workflow.conditions[index].params) {
            for (let j in i.values) {
                const operation = i.values[j].operation.split(' ')
                if(indexParam === 0){
                    condition += ` ${operation[0]} (`
                } else {
                    condition += ` ${operation[0]} `
                }

                if(i.values[j].operation === 'OR IN' || i.values[j].operation === 'AND IN'){
                    condition += `${i.param} IN (${i.values[j].from})`
                } else if(i.values[j].operation === 'OR ILIKE' || i.values[j].operation === 'AND ILIKE'){
                    condition += `${i.param} ILIKE '%${i.values[j].from}%'`
                }
                else {
                    condition += `${i.param}='${i.values[j].from}'`
                }
            }
            indexParam++
        }
        condition += ")"

        result = await sequelize.query(workflow.source.replace('?', ':key') + condition, {
            replacements: { key: key },
            type: sequelize.QueryTypes.SELECT
        })
        if(result.length !== 0){
            workflowCondition = workflow.conditions[index]
        }

        index++
    } while(result.length === 0 && workflow.conditions.length !== index)

    if(result.length != 0) {
        let tWorkflow = {}
        const transaction = await sequelize.transaction()
        try {
            const prefix = `WF-${moment().format('YYYYMMDD')}`

            const lastWorkflow = await models.TWorkflow.findOne({
                where: {
                    t_workflow_number: {
                        [Op.like]: `${prefix}%`
                    }
                },
                order: [['t_workflow_number', 'DESC']]
            })

            // Clone t_workflows
            const currentStep = await models.WorkflowStep.findOne({
                where:{
                    action: 'start',
                    wfc_code: workflowCondition.wfc_code
                }
            })

            let sequence = 1

            if (lastWorkflow) {
                const lastNumber = parseInt(lastWorkflow.t_workflow_number.slice(-3))
                sequence = lastNumber + 1
            }

            const workflowNumber = `${prefix}${sequence.toString().padStart(3,'0')}`

            tWorkflow = await models.TWorkflow.create({
                t_workflow_number: workflowNumber,
                wf_code: workflow.wf_code,
                type: workflow.workflow_type,
                source_type: workflow.source_type,
                source: workflow.source,
                key: key,
                next_step: currentStep.next_step,
                status: 'processing',
                current_log: 'Workflow Sent',
                created_by: req.user.user_code,
                updated_by: req.user.user_code
            }, {transaction, req, models})

            // Clone Workflow Step
            const workflowStep = await models.WorkflowStep.findAll({
                where: {
                    wfc_code: workflowCondition.wfc_code
                },
                include: [
                    {
                        model: models.WorkflowUpdateValue,
                        as: 'workflow_update_values',
                    },
                    {
                        model: models.WorkflowNotification,
                        as: 'workflow_notifications',
                    },
                    {
                        model: models.WorkflowApproval,
                        as: 'workflow_approvals',
                    },
                    {
                        model: models.WorkflowQuery,
                        as: 'workflow_queries',
                    },
                    {
                        model: models.WorkflowScript,
                        as: 'workflow_scripts',
                    },
                ],
            })

            for (let i in workflowStep) {
                const tWorkflowStep = await models.TWorkflowStep.create({
                    t_workflow_number: tWorkflow.t_workflow_number,
                    t_wf_step_code: `T${workflowStep[i].wf_step_code}-${randomString.generate(7)}`,
                    wf_step_code: workflowStep[i].wf_step_code,
                    action: workflowStep[i].action,
                    description: workflowStep[i].description,
                    next_step: workflowStep[i].next_step,
                    status: 'unprocessed',
                    result: null,
                    executed_by: null,
                    executed_at: null,
                }, {transaction, req, models})

                // Clone Update Value
                if (workflowStep[i].workflow_update_values) {
                    for (let j of workflowStep[i].workflow_update_values) {
                        await models.TWorkflowUpdateValue.create({
                            t_wf_step_code: tWorkflowStep.t_wf_step_code,
                            table_object_code: j.table_object_code,
                            key: j.key,
                            column: j.column,
                            value: j.value,
                        }, {transaction, req, models})
                    }
                }

                // Clone Notification
                if (workflowStep[i].workflow_notifications) {
                    for (let j of workflowStep[i].workflow_notifications) {
                        await models.TWorkflowNotification.create({
                            t_wf_step_code: tWorkflowStep.t_wf_step_code,
                            mail_template_code: j.mail_template_code,
                            notification_template_code: j.notification_template_code,
                            send_wa: j.send_wa,
                            key: j.key,
                            to: j.to,
                        }, {transaction, req, models})
                    }
                }

                // Clone Approval
                if (workflowStep[i].workflow_approvals) {
                    for (let j of workflowStep[i].workflow_approvals) {
                        await models.TWorkflowApproval.create({
                            t_wf_step_code: tWorkflowStep.t_wf_step_code,
                            task_code: j.task_code,
                            key: j.key,
                            to: j.to,
                            approve: j.approve,
                            send_back: j.send_back,
                            reject: j.reject,
                        }, {transaction, req, models})
                    }
                }

                // Clone Query
                if (workflowStep[i].workflow_queries) {
                    for (let j of workflowStep[i].workflow_queries) {
                        await models.TWorkflowQuery.create({
                            t_wf_step_code: tWorkflowStep.t_wf_step_code,
                            query: j.query
                        }, {transaction, req, models})
                    }
                }

                // Clone Script
                if (workflowStep[i].workflow_scripts) {
                    for (let j of workflowStep[i].workflow_scripts) {
                        await models.TWorkflowScript.create({
                            t_wf_step_code: tWorkflowStep.t_wf_step_code,
                            script_code: j.script_code
                        }, {transaction, req, models})
                    }
                }
            }

            await transaction.commit()
        } catch (error) {
            await transaction.rollback()
            throw error
        }

        // get t_workflow_steps
        const startStep = await models.TWorkflowStep.findOne({
            where:{
                action: 'start',
                t_workflow_number: tWorkflow.t_workflow_number
            }
        })

        await updateTWorkflowStep(req, startStep, '', 'processed')

        // Update transaction_logs
        let log_code = ''
        if(workflow.workflow_type === "Inventory Order"){
            log_code = 'WO'
        } else if(workflow.workflow_type === 'MCR'){
            log_code = 'MCR'
        } else {
            log_code = 'EXP'
        }

        req.body = {
            log_code:log_code,
            log_type:'approval_action',
            log_key:key,
            message:'Sent by ' + req.user.name,
            note:'',
            result:'send'
        }
        await transactionLogService.create(req)

        // Get source
        const source = await getSource(key)
        await updateTWorkflow(req, startStep.t_workflow_number, 'start', startStep.next_step, 'Approval started')
        await nextStep(req, source, key)
    }

    return true;
}

async function getSource(key){
    const tWorkflow = await models.TWorkflow.findOne({
        where: {
            key: key,
        }
    })

    if(tWorkflow.source_type === 'query'){
        return await sequelize.query(tWorkflow.source.replace('?', ':key'), {
            replacements: { key: key },
            type: sequelize.QueryTypes.SELECT
        })
    } else if(tWorkflow.source === 'service'){

    }
}

async function updateTWorkflowStep(req, currentStep, result, status){
    await models.TWorkflowStep.update(
        {
            status: status,
            result: result,
            executed_at: moment().toISOString(),
            executed_by: req.user.user_code
        },
        {
            where: {
                t_wf_step_code: currentStep.t_wf_step_code
            },
            returning: true,
            individualHooks: true,
            req,
            models,
        }
    )
}

async function nextStep(req, source, key, authSapData = null) {
    const tWorkflow = await models.TWorkflow.findOne({ where: {key: key} })
    if(key.startsWith('MCR') && source[0]?.mcr_number){
        source = await getSource(key)
    }

    // Get next action
    const dataNextStep = await models.TWorkflowStep.findOne({
        where:{
            t_workflow_number: tWorkflow.t_workflow_number,
            wf_step_code: tWorkflow.next_step
        }
    })

    // Run Action
    if (dataNextStep.action == 'script') {
        // Jika actionnya adalah script, maka perlu lempar authSapData yg berisikan username & password SAP
        await functions[`${dataNextStep.action}`](req, dataNextStep, source, key, authSapData)
    } else {
        await functions[`${dataNextStep.action}`](req, dataNextStep, source, key)
    }


    // Insert transaction log
    let log_code = ''
    if(tWorkflow.type === 'Inventory Order'){
        log_code = 'WO'
    } else if(tWorkflow.type === 'MCR'){
        log_code = 'MCR'
    } else {
        log_code = 'EXP'
    }
    req.body = {
        log_code: log_code,
        log_type: dataNextStep.action,
        log_key: key,
        message: `${dataNextStep.action} executed successfully`,
        note: '',
        result: dataNextStep.action
    }
    await transactionLogService.create(req)

    if(dataNextStep.next_step) {
        // Update status T Workflow Step
        await updateTWorkflowStep(req, dataNextStep, '', 'processed')

        // Update t_workflows
        await updateTWorkflow(req, dataNextStep.t_workflow_number, '', dataNextStep.next_step, `${dataNextStep.action} executed successfully`)

        // Re-run nextStep
        await nextStep(req, source, key)
    }
}

async function updateTWorkflow(req, t_workflow_number, status, nextStep, currentLog) {
    return await models.TWorkflow.update(
        {
            next_step: nextStep,
            status: status,
            current_log: currentLog
        },
        {
            where: {
                t_workflow_number: t_workflow_number
            },
            returning: true,
            individualHooks: true,
            req,
            models,
        }
    )
}

async function findApproval(req, source){
    let data = null
    if(source[0].approval_level === 'receiver'){
        const recipient = JSON.parse(source[0].recipient)
        for(let i of recipient){
            if(i.value === req.user.user_code){
                data = await models.User.findOne({
                    where:{
                        user_code: req.user.user_code,
                    },
                    attributes: {
                        exclude: ['password'] // fields you want to hide
                    },
                    include: {
                        model: models.Role,
                        as: "roles",
                    }
                })
            }
        }
    } else {
        data = await models.User.findOne({
            where:{
                user_code: req.user.user_code,
            },
            attributes: {
                exclude: ['password'] // fields you want to hide
            },
            include: {
                model: models.Role,
                as: "roles",
                where : {
                    role_code: source[0].approval_level || source[0].status
                }
            }
        })
    }

    let delegateUser = null
    if(!data){
        const delegation = await otherDB.getOtherDB(`SELECT * FROM public.authority WHERE "delegationId"=$1 AND ("startDate" <= to_timestamp($2 / 1000) AND "endDate" >= to_timestamp($3 / 1000))`, process.env.DB_PMD, [req.user.user_code, moment.now(), moment.now()])
        let temporaryAccess = []
        if(delegation){
            for(let i of delegation){
                if(source[0].mcr_code){
                    const user_code = await otherDB.getOtherDB(`SELECT * FROM public.approver_profiles WHERE "position_id" = $1`, process.env.DB_PMD, [i.id])

                    const userDelegation = await userService.getUserByCode(user_code[0].employee_id)
                    userDelegation.roles.map((item) => {
                        if(!temporaryAccess.includes(item.role_code)){
                            temporaryAccess.push(item.role_code)
                        }
                    })

                    if(temporaryAccess.includes(source[0].status)){
                        data = req.user
                        delegateUser = await models.User.findOne({
                            where:{
                                user_code: user_code[0].employee_id,
                            }
                        })
                    }
                } else {
                    const user_code = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "positionId"=$1`, process.env.DB_PMD, [i.id])
                    if(source[0].approval_level === 'receiver'){
                        for(let i of JSON.parse(source[0].recipient)){
                            if(i.value === user_code[0].id){
                                data = req.user
                                delegateUser = await models.User.findOne({
                                    where:{
                                        user_code: user_code[0].id,
                                    }
                                })
                            }
                        }
                    } else {
                        const userDelegation = await userService.getUserByCode(user_code[0].id)
                        userDelegation.roles.map((item) => {
                            if(!temporaryAccess.includes(item.role_code)){
                                temporaryAccess.push(item.role_code)
                            }
                        })
                        if(temporaryAccess.includes(source[0].approval_level)){
                            data = req.user
                            delegateUser = await models.User.findOne({
                                where:{
                                    user_code: user_code[0].id,
                                }
                            })
                        }
                    }
                }
            }
        }
    }

    const role = await models.Role.findOne(
        {where: {role_code:source[0].approval_level || source[0].status}},
    )

    if (data && typeof data === "object") {
        data.approval_level_name = role.role_name
        data.approval_level_code = role.role_code
        if(delegateUser){
            data.user_delegation = delegateUser
        }
    }

    return data;
}

async function approval(req, currentStep, source, key){
    const tWorkflowApproval = await models.TWorkflowApproval.findOne({
        where: {
            t_wf_step_code: currentStep.t_wf_step_code
        },
        include: [
            {
                model: models.Task,
                as: "tasks"
            }
        ]
    })

    return await sequelize.query(tWorkflowApproval.tasks.source.replace('?', ':key'), {
        replacements: { key: key },
        type: sequelize.QueryTypes.UPDATE
    })
}

async function approve(req, key){
    const tWorkflow = await models.TWorkflow.findOne({ where: {key: key} })
    const currentStep = await models.TWorkflowStep.findOne({
        where:{
            t_workflow_number: tWorkflow.t_workflow_number,
            wf_step_code: tWorkflow.next_step
        }
    })

    try{
        const source = await getSource(key)
        const findApp = await findApproval(req, source)
        const authSapData = {
            username: req.body.username,
            password: req.body.password,
        }

        if(findApp || (source[0].status === 'processing' && source[0].approval_level === 'receiver')){
            await updateTWorkflowStep(req, currentStep, 'approve', 'processed')

            // Insert transaction_logs
            let log_code = ''
            if(tWorkflow.type === 'Inventory Order'){
                log_code = 'WO'
            } else if(tWorkflow.type === 'MCR'){
                log_code = 'MCR'
                findApp.status_role = source[0].status
            } else {
                log_code = 'EXP'
            }

            req.body = {
                log_code: log_code,
                log_type: 'approval_action',
                log_key: key,
                message: 'Approved by ' + req.user.name,
                note: req.body.note || '',
                result: 'approve',
                data:JSON.stringify(findApp)
            }
            await transactionLogService.create(req)

            // Update t_workflows
            const tWorkflowApproval = await models.TWorkflowApproval.findOne({
                where:{
                    t_wf_step_code: currentStep.t_wf_step_code
                }
            })

            await updateTWorkflow(req, currentStep.t_workflow_number, 'approve', tWorkflowApproval.approve, 'Approved by ' + req.user.name)

            await nextStep(req, source, key, authSapData)
        } else {
            const err = new Error("You dont have permission to approve");
            err.statusCode = 403;
            throw err;
        }
    } catch (error) {
        await updateTWorkflow(req, currentStep.t_workflow_number, 'approve', currentStep.wf_step_code, 'Approval Action')
        throw error
    }
}

async function send_back(req, key){
    const source = await getSource(key)
    const findApp = await findApproval(req, source)

    if(findApp){
        const tWorkflow = await models.TWorkflow.findOne({ where: {key: key} })
        const currentStep = await models.TWorkflowStep.findOne({
            where:{
                t_workflow_number: tWorkflow.t_workflow_number,
                wf_step_code:tWorkflow.next_step
            }
        })

        await updateTWorkflowStep(req, currentStep, 'send_back', 'processed')

        // Insert transaction_logs
        let log_code = ''
        if(tWorkflow.type === 'Inventory Order'){
            log_code = 'WO'
        } else if(tWorkflow.type === 'MCR'){
            log_code = 'MCR'
            findApp.status_role = source[0].status
        } else {
            log_code = 'EXP'
        }
        req.body = {
            log_code: log_code,
            log_type: 'approval_action',
            log_key: key,
            message: 'Send Back by ' + req.user.name,
            note: req.body.note,
            result: 'send_back',
            data:JSON.stringify(findApp)
        }
        await transactionLogService.create(req)

        // Update t_workflows
        const tWorkflowApproval = await models.TWorkflowApproval.findOne({
            where:{
                t_wf_step_code:currentStep.t_wf_step_code
            }
        })

        await updateTWorkflow(req, currentStep.t_workflow_number, 'send_back', tWorkflowApproval.send_back, 'Send Back by ' + req.user.name)
        await nextStep(req, source, key)
    } else {
        const err = new Error("You dont have permission to send back");
        err.statusCode = 403;
        throw err;
    }
}

async function reject(req, key) {
    const source = await getSource(key)
    const findApp = await findApproval(req, source)

    if(findApp){
        const tWorkflow = await models.TWorkflow.findOne({ where: {key: key} })
        const currentStep = await models.TWorkflowStep.findOne({
            where:{
                t_workflow_number: tWorkflow.t_workflow_number,
                wf_step_code: tWorkflow.next_step,
            }
        })
        await updateTWorkflowStep(req, currentStep, 'reject', 'processed')

        // Insert transaction_logs
        let log_code = ''
        if(tWorkflow.type === 'Inventory Order'){
            log_code = 'WO'
        } else if(tWorkflow.type === 'MCR'){
            log_code = 'MCR'
            findApp.status_role = source[0].status
        } else {
            log_code = 'EXP'
        }
        req.body = {
            log_code: log_code,
            log_type: 'approval_action',
            log_key: key,
            message: 'Rejected by ' + req.user.name,
            note: req.body.note,
            result: 'reject',
            data:JSON.stringify(findApp)
        }
        await transactionLogService.create(req)

        // Update t_workflows
        const tWorkflowApproval = await models.TWorkflowApproval.findOne({
            where:{
                t_wf_step_code:currentStep.t_wf_step_code
            }
        })

        await updateTWorkflow(req, currentStep.t_workflow_number, 'reject', tWorkflowApproval.reject, 'Rejected by ' + req.user.name)
        await nextStep(req, source, key)

        if(tWorkflow.type === 'Inventory Order'){
            const result = await orderService.deleteComponentRejected(req, key)
        } else if(tWorkflow.type === 'Expediting') {
            await expeditingService.deleteItemRejected(req, key)
        }
    } else {
        const err = new Error("You dont have permission to reject");
        err.statusCode = 403;
        throw err;
    }
}

async function query(req, currentStep, source, key){
    const TWorkflowQuery = await models.TWorkflowQuery.findOne({
        where: {
            t_wf_step_code: currentStep.t_wf_step_code
        }
    })

    return await sequelize.query(TWorkflowQuery.query.replace('?', ':key'), {
        replacements: { key: key },
        type: sequelize.QueryTypes.UPDATE
    })
}

async function notification(req, currentStep, source, key){
    if(key.startsWith('MCR') && !source[0]?.mcr_number){
        source = await getSource(key)
    }

    const tWorkflowNotification = await models.TWorkflowNotification.findOne({
        where: {
            t_wf_step_code: currentStep.t_wf_step_code
        }
    })
    let user = []

    if(tWorkflowNotification.to === 'head_of_department'){
        const userHCML = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "id"=$1`, process.env.DB_PMD, [source[0].ordered_for])
        if(userHCML){
            const approverEmail = userHCML[0].approver1email.split('; ')
            for(let i of approverEmail){
                const getUserfromPostitionPMD = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "email"=$1`, process.env.DB_PMD, [i])
                if(getUserfromPostitionPMD){
                    const userSupervisor = {
                        'user_code':getUserfromPostitionPMD[0].id,
                        'email':getUserfromPostitionPMD[0].email,
                        'name':getUserfromPostitionPMD[0].name
                    }
                    user.push(userSupervisor)
                }
            }
        }
    } else if (tWorkflowNotification.to === 'receiver'){
        const recipient = JSON.parse(source[0].recipient)
        let recipientIn = []

        for(let i of recipient){
            recipientIn.push(i.value)
        }
        user = await models.User.findAll({
            where: {
                user_code: {[Op.in]: recipientIn},
            },
            attributes: {
                exclude: ['password'],
            },
        })
    } else if (tWorkflowNotification.to === 'creator' || tWorkflowNotification.to === 'vendor'){
        user = await models.User.findAll({
            where: {
                user_code: source[0].created_by
            },
            attributes: {
                exclude: ['password'],
            },
        })
    } else if (tWorkflowNotification.to === 'expediting_receiver') {
        const expeditingReceiver = await models.ExpeditingRecipient.findAll({
            where: { expediting_number: source[0].expediting_number }
        });

        for(let i of expeditingReceiver) {
            const result = await models.User.findOne({
                where:{email:i.recipient}
            })
            if(result){
                user.push(result)
            }
        }
    } else if (tWorkflowNotification.to === 'vendor') {
        const expediting = await models.Expediting.findAll({
            where: { expediting_number: source[0].expediting_number }
        });

        user = await models.User.findAll({
            where:{user_code: source[0].created_by},
            attributes: {
                exclude: ['password'],
            },
        })
    } else if(tWorkflowNotification.to === 'head'){
        const userHCML = await otherDB.getOtherDB(`SELECT * FROM public.approver_profiles WHERE "employee_id"=$1`, process.env.DB_PMD, [source[0].request_for])
        if(userHCML){
            const approverEmail = userHCML[0].level_1_email.split('; ')
            for(let i of approverEmail){
                const getUserfromPostitionPMD = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "email"=$1`, process.env.DB_PMD, [i])
                if(getUserfromPostitionPMD){
                    const userSupervisor = {
                        'user_code':getUserfromPostitionPMD[0].id,
                        'email':getUserfromPostitionPMD[0].email,
                        'name':getUserfromPostitionPMD[0].name
                    }
                    user.push(userSupervisor)
                }
            }
        }
    } else if(tWorkflowNotification.to === 'vp'){
        const userHCML = await otherDB.getOtherDB(`SELECT * FROM public.approver_profiles WHERE "employee_id"=$1`, process.env.DB_PMD, [source[0].request_for])
        if(userHCML){
            const approverEmail = (userHCML[0].level_3 === '80000000') ? userHCML[0].level_2_email.split('; ') : userHCML[0].level_3_email.split('; ')
            for(let i of approverEmail){
                const getUserfromPostitionPMD = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "email"=$1`, process.env.DB_PMD, [i])
                if(getUserfromPostitionPMD){
                    const userVP = {
                        'user_code':getUserfromPostitionPMD[0].id,
                        'email':getUserfromPostitionPMD[0].email,
                        'name':getUserfromPostitionPMD[0].name
                    }
                    user.push(userVP)
                }
            }
        }
    } else {
        user = await models.User.findAll({
            attributes: {
                exclude: ['password'],
            },
            include: [
                {
                    model: models.Role,
                    as: "roles",
                    where: {
                        role_code: tWorkflowNotification.to
                    }
                }
            ]
        })
    }

    if(tWorkflowNotification.to != 'head_of_department' && tWorkflowNotification.to != 'head'){
        if(tWorkflowNotification.to === 'vendor'){
            const getEmailFromVera = await otherDB.getOtherDB(`SELECT * FROM public.vendor_account WHERE "vendor_infoId"='${user[0].vendor_number}' AND 'invimart' = ANY(module)`, process.env.DB_VERA)
            if(getEmailFromVera){
                let user = []
                for(let i of getEmailFromVera){
                    const vera = await models.User.findOne({
                        where:{email:i.email}
                    })
                    if(vera){
                        user.push({
                            user_code:vera.user_code,
                            email:i.email,
                            name:vera.name
                        })
                    }
                }
            } else {
                user[0].email ='sst.invimart@gmail.com'
            }
        } else {
            for(let i in user){
                const getEmailFromPMD = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE id='${user[i].user_code}'`, process.env.DB_PMD)
                if (getEmailFromPMD) {
                    user[i].email = getEmailFromPMD[0].email
                } else {
                    user[i].email = 'sst.invimart@gmail.com'
                }
            }
        }
    }

    for(let i of user){
        const userHCML = await otherDB.getOtherDB(`SELECT * FROM public.employee_view WHERE "id"='${i.user_code}'`, process.env.DB_PMD)
        if(userHCML){
            const delegation = await otherDB.getOtherDB(`SELECT * FROM public.authority WHERE "id"='${userHCML[0].positionId}' AND ("startDate" <= to_timestamp(${moment.now()} / 1000) AND "endDate" >= to_timestamp(${moment.now()} / 1000))`, process.env.DB_PMD)
            if(delegation){
                for(let j of delegation){
                    const userDelegate = await models.User.findOne({
                        where:{
                            user_code:j.delegationId
                        },
                    })
                    if(userDelegate){
                        user.push(userDelegate)
                    }
                }
            }
        }

    }

    req.body = {
        mail_template_code: tWorkflowNotification.mail_template_code,
        source: source[0],
        to: user
    }

    await sendMail.insert(req)

    let notifiable_type = ''
    if(source[0]?.mcr_code){
        notifiable_type = 'MCR'
    } else {
        notifiable_type = 'WO'
    }
    req.body = {
        notification_template_code: tWorkflowNotification.notification_template_code,
        source: source[0],
        to: user,
        notifiable_type: notifiable_type
    }
    await notificationService.create(req)
}

async function script(req, currentStep, source, key, authSapData){
    const TWorkflowScript = await models.TWorkflowScript.findOne({
        where: {
            t_wf_step_code: currentStep.t_wf_step_code
        }
    })

    const script = await models.Script.findOne({
        where: {
            script_code: TWorkflowScript.script_code
        }
    })

    const serviceFunction = await script.action.split("-")
    const module = require(`${serviceFunction[0]}`)
    await module[`${serviceFunction[1]}`](req, source, authSapData)
}

async function finish(req, currentStep, source, key){
    await updateTWorkflow(req, currentStep.t_workflow_number, 'approved', currentStep.next_step, 'finish')
}

async function fail(req, currentStep, source, key){
    await updateTWorkflow(req, currentStep.t_workflow_number, 'rejected', currentStep.next_step, 'fail')
}


const functions = {
    approval,
    approve,
    send_back,
    reject,
    notification,
    script,
    finish,
    fail,
    query
}

module.exports = {
    start,
    approve,
    send_back,
    reject,
    findApproval
}