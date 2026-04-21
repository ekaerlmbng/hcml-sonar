const { Op, where } = require("sequelize")
const models = require("../../../models")
const pagination = require("../../../utils/pagination")
const { sequelize } = require("../../../config/database")

exports.getWorkflowPagination = async (req) => {
    const {
        wf_code,
        workflow_type,
        source_type,
        source,
        status,
        created_by,
        updated_by,
    } = req.query
    const whereClause = {}

    if (wf_code) {
        whereClause.wf_code = wf_code
    }

    if (workflow_type) {
        whereClause.workflow_type = workflow_type
    }

    if (status) {
        whereClause.status = status
    }

    if (source_type) {
        whereClause.source_type = { [Op.iLike]: `%${source_type}%` }
    }

    if (source) {
        whereClause.source = { [Op.iLike]: `%${source}%` }
    }

    if (created_by) {
        whereClause.created_by = created_by
    }

    if (updated_by) {
        whereClause.updated_by = updated_by
    }

    const query = {
        where: whereClause,
    }

    const data = await pagination(models.Workflow, query, req)

    return data
}

exports.getWorkflow = async () => {
    return await models.Workflow.findAll({ where: { status: 1 } })
}

function generateUniqueWFCode() {
    const randomNumber = Math.floor(1 + Math.random() * 999)
    const formattedNumber = String(randomNumber).padStart(3, "0")
    return `WF${formattedNumber}`
}

exports.createWorkflow = async (req) => {
    const { workflow_type, source_type, source, status } = req.body
    const user = req.user

    const transaction = await sequelize.transaction()

    try {
        let wf_code
        let existWorkflow
        do {
            wf_code = generateUniqueWFCode()
            existWorkflow = await models.Workflow.findOne({
                where: { wf_code },
            })
        } while (existWorkflow)

        const newWorkflow = await models.Workflow.create(
            {
                wf_code,
                workflow_type,
                source_type,
                source,
                status,
                created_by: user.user_code,
                updated_by: user.user_code,
            },
            {
                transaction,
                req,
                models,
            }
        )

        await transaction.commit()

        return newWorkflow
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.getWorkflowByCode = async (code) => {
    const workflow = await models.Workflow.findOne({
        where: {
            wf_code: code,
        },
    })

    if (workflow) {
        return workflow
    } else {
        const err = new Error("workflow not found");
        err.statusCode = 404;
        throw err;
    }
}

exports.updateWorkflow = async (req) => {
    const { workflow_type, source_type, source } = req.body
    const transaction = await sequelize.transaction()

    const workflow = await models.Workflow.findOne({
        where: {
            wf_code: req.params.code,
        },
    })

    if (!workflow) {
        const err = new Error("workflow not found");
        err.statusCode = 404;
        throw err;
    }

    try {
        const [updated, [updatedWorkflow]] = await models.Workflow.update(
            {
                workflow_type,
                source_type,
                source,
                updated_by: req.user.user_code,
            },
            {
                where: { wf_code: req.params.code },
                transaction,
                individualHooks: true,
                req,
                models,
            }
        )

        if (updated === 0 && !updatedWorkflow) {
            throw new Error("Failed to update workflow")
        }

        await transaction.commit()

        return updatedWorkflow
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.changeStatusWorkflow = async (req) => {
    const { status } = req.body

    const workflow = await models.Workflow.findOne({
        where: {
            wf_code: req.params.code,
        },
    })

    if (!workflow) {
        const err = new Error("workflow not found");
        err.statusCode = 404;
        throw err;
    }

    const transaction = await sequelize.transaction()

    try {
        const [updated, [updatedWorkflow]] = await models.Workflow.update(
            {
                status,
            },
            {
                where: { wf_code: req.params.code },
                transaction,
                individualHooks: true,
                req,
                models,
            }
        )

        if (updated === 0 && !updatedWorkflow) {
            throw new Error("Failed to change status workflow")
        }

        await transaction.commit()

        return updatedWorkflow
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

function generateUniqueWFCCode(wf_code) {
    const randomNumber = Math.floor(1 + Math.random() * 999)
    const formattedNumber = String(randomNumber).padStart(3, "0")
    return `${wf_code}-C${formattedNumber}`
}

exports.createWorkflowCondition = async (req) => {
    const { condition } = req.body
    const wf_code = req.params.code

    let workFlow = await models.Workflow.findOne({ where: { wf_code } })
    if (!workFlow) {
        const err = new Error("workflow not found");
        err.statusCode = 404;
        throw err;
    }

    const transaction = await sequelize.transaction()

    try {
        let wfc_code
        let existWorkflowCondition
        do {
            wfc_code = generateUniqueWFCCode(wf_code)
            existWorkflowCondition = await models.WorkflowCondition.findOne({
                where: { wfc_code },
            })
        } while (existWorkflowCondition)

        const workflowCondition = await models.WorkflowCondition.create(
            {
                wfc_code,
                wf_code,
                condition,
            },
            {
                transaction,
                req,
                models,
            }
        )

        let wf_step_code_start
        let existWorkflowStepStart
        do {
            wf_step_code_start = generateUniqueWFSCode(
                workflowCondition.wf_code
            )
            existWorkflowStepStart = await models.WorkflowStep.findOne({
                where: { wf_step_code: wf_step_code_start },
            })
        } while (existWorkflowStepStart)

        await models.WorkflowStep.create(
            {
                wf_step_code: wf_step_code_start,
                wfc_code: wfc_code,
                action: "start",
                description: "Start",
            },
            {
                transaction,
                req,
                models,
            }
        )

        let wf_step_code_end
        let existWorkflowStepEnd
        do {
            wf_step_code_end = generateUniqueWFSCode(workflowCondition.wf_code)
            existWorkflowStepEnd = await models.WorkflowStep.findOne({
                where: { wf_step_code: wf_step_code_end },
            })
        } while (existWorkflowStepEnd)

        await models.WorkflowStep.create(
            {
                wf_step_code: wf_step_code_end,
                wfc_code: wfc_code,
                action: "finish",
                description: "Finish",
            },
            {
                transaction,
                req,
                models,
            }
        )

        await transaction.commit()

        return workflowCondition
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.listWorkflowCondition = async (req) => {
    const query = {
        where: {
            wf_code: req.params.code,
        },
    }

    return await pagination(models.WorkflowCondition, query, req)
}

exports.getWorkflowCondition = async (wf_code, wfc_code) => {
    const workflowCondition = await models.WorkflowCondition.findOne({
        where: {
            wf_code: wf_code,
            wfc_code: wfc_code,
        },
    })

    if (workflowCondition) {
        return workflowCondition
    } else {
        const err = new Error("workflow condition not found");
        err.statusCode = 404;
        throw err;
    }
}

exports.updateWorkflowCondition = async (req) => {
    const { condition } = req.body
    const transaction = await sequelize.transaction()

    const workflowCondition = await models.WorkflowCondition.findOne({
        where: {
            wf_code: req.params.code,
            wfc_code: req.params.wfc_code,
        },
    })

    if (!workflowCondition) {
        const err = new Error("workflow condition not found");
        err.statusCode = 404;
        throw err;
    }

    try {
        const [updated, [updatedWorkflowCondition]] =
            await models.WorkflowCondition.update(
                {
                    condition,
                },
                {
                    where: { wfc_code: req.params.wfc_code },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )

        if (updated === 0 && !updatedWorkflowCondition) {
            throw new Error("Failed to update workflow condition")
        }

        await transaction.commit()

        return updatedWorkflowCondition
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.deleteWorkflowCondition = async (req) => {
    const wf_code = req.params.code
    const wfc_code = req.params.wfc_code
    const transaction = await sequelize.transaction()

    const workflowCondition = await models.WorkflowCondition.findOne({
        where: {
            wf_code: req.params.code,
            wfc_code: req.params.wfc_code,
        },
        include: [
            {
                model: models.WorkflowConditionParam,
                as: "params",
                attributes: ["wfcp_code"],
            },
            {
                model: models.WorkflowStep,
                attributes: ["wf_step_code"],
                as: "workflow_steps",
            },
        ],
        distinct: true,
    })

    try {
        for (const wfcParam of workflowCondition.params) {
            await models.WorkflowConditionParamValue.destroy({
                where: { wfcp_code: wfcParam.wfcp_code },
                transaction,
                individualHooks: true,
                req,
                models,
            })
        }

        await models.WorkflowConditionParam.destroy({
            where: { wfc_code: workflowCondition.wfc_code },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        for (const workflowStep of workflowCondition.workflow_steps) {
            await models.WorkflowScript.destroy({
                where: { wf_step_code: workflowStep.wf_step_code },
                transaction,
                individualHooks: true,
                req,
                models,
            })

            await models.WorkflowQuery.destroy({
                where: { wf_step_code: workflowStep.wf_step_code },
                transaction,
                individualHooks: true,
                req,
                models,
            })

            await models.WorkflowUpdateValue.destroy({
                where: { wf_step_code: workflowStep.wf_step_code },
                transaction,
                individualHooks: true,
                req,
                models,
            })

            await models.WorkflowApproval.destroy({
                where: { wf_step_code: workflowStep.wf_step_code },
                transaction,
                individualHooks: true,
                req,
                models,
            })

            await models.WorkflowNotification.destroy({
                where: { wf_step_code: workflowStep.wf_step_code },
                transaction,
                individualHooks: true,
                req,
                models,
            })
        }

        await models.WorkflowStep.destroy({
            where: { wfc_code: workflowCondition.wfc_code },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        const deleted = await models.WorkflowCondition.destroy({
            where: { wf_code: wf_code, wfc_code: workflowCondition.wfc_code },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        if (!deleted) {
            const err = new Error("workflow condition not found");
            err.statusCode = 404;
            throw err;
        }

        await transaction.commit()

        return { message: "workflow condition deleted successfully" }
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

function generateUniqueWFSCode(wf_code) {
    const randomNumber = Math.floor(1 + Math.random() * 999)
    const formattedNumber = String(randomNumber).padStart(3, "0")
    return `${wf_code}-S${formattedNumber}`
}

getDataWorkfloStep = async (wfc_code, wf_step_code) => {
    return await models.WorkflowStep.findOne({
        where: {
            wfc_code: wfc_code,
            wf_step_code: wf_step_code,
        },
        include: [
            {
                model: models.WorkflowCondition,
                as: "workflow_conditions",
            },
            {
                model: models.WorkflowScript,
                as: "workflow_scripts",
                include: [
                    {
                        model: models.Script,
                        as: "scripts",
                    },
                ],
            },
            {
                model: models.WorkflowQuery,
                as: "workflow_queries",
            },
            {
                model: models.WorkflowUpdateValue,
                as: "workflow_update_values",
                include: [
                    {
                        model: models.TableObject,
                        as: "table_objects",
                    },
                ],
            },
            {
                model: models.WorkflowApproval,
                as: "workflow_approvals",
                include: [
                    {
                        model: models.Task,
                        as: "tasks",
                        include: [
                            {
                                model: models.TaskMenu,
                                as: "task_menus",
                            },
                        ],
                    },
                ],
            },
            {
                model: models.WorkflowNotification,
                as: "workflow_notifications",
                include: [
                    {
                        model: models.MailTemplate,
                        as: "mail_templates",
                    },
                    {
                        model: models.NotificationTemplate,
                        as: "notification_templates",
                    },
                ],
            },
        ],
    })
}

exports.copyWorkflowCondition = async (req) => {
    const { condition } = req.body
    const transaction = await sequelize.transaction()

    const workflowCondition = await models.WorkflowCondition.findOne({
        where: {
            wf_code: req.params.code,
            wfc_code: req.params.wfc_code,
        },
        include: [
            {
                model: models.WorkflowConditionParam,
                as: "params",
                attributes: ["param"],
                include: [
                    {
                        model: models.WorkflowConditionParamValue,
                        as: "values",
                        attributes: ["operation", "from", "to"],
                    },
                ],
            },
            {
                model: models.WorkflowStep,
                as: "workflow_steps",
            },
        ],
        distinct: true,
    })

    if (!workflowCondition) {
        const err = new Error("workflow condition not found");
        err.statusCode = 404;
        throw err;
    }

    try {
        let wfc_code
        let existWorkflowCondition
        do {
            wfc_code = generateUniqueWFCCode(workflowCondition.wf_code)
            existWorkflowCondition = await models.WorkflowCondition.findOne({
                where: { wfc_code },
            })
        } while (existWorkflowCondition)

        const newWorkflowCondition = await models.WorkflowCondition.create(
            {
                wfc_code,
                wf_code: workflowCondition.wf_code,
                condition: condition,
            },
            {
                transaction,
                req,
                models,
            }
        )

        for (const wfcParam of workflowCondition.params) {
            let wfcp_code
            let existWorkflowConditionParam
            do {
                wfcp_code = generateUniqueWFCPCode(
                    newWorkflowCondition.wfc_code
                )
                existWorkflowConditionParam =
                    await models.WorkflowConditionParam.findOne({
                        where: { wfcp_code },
                    })
            } while (existWorkflowConditionParam)

            const newWorkflowConditionParam =
                await models.WorkflowConditionParam.create(
                    {
                        wfc_code: newWorkflowCondition.wfc_code,
                        wfcp_code,
                        param: wfcParam.param,
                    },
                    {
                        transaction,
                        req,
                        models,
                    }
                )

            if (wfcParam.values && wfcParam.values.length > 0) {
                const paramValues = wfcParam.values.map((value) => ({
                    wfcp_code: newWorkflowConditionParam.wfcp_code,
                    operation: value.operation,
                    from: value.from,
                    to: value.to ?? null,
                }))

                await models.WorkflowConditionParamValue.bulkCreate(
                    paramValues,
                    {
                        transaction,
                        req,
                        models,
                    }
                )
            }
        }

        let changeCode = {}
        let newStepCodes = []
        for (const workflowStep of workflowCondition.workflow_steps) {
            const dataWorkflowStep = await getDataWorkfloStep(
                workflowStep.wfc_code,
                workflowStep.wf_step_code
            )

            let new_wf_step_code
            let existWorkflowStepCode
            do {
                new_wf_step_code = generateUniqueWFSCode(
                    workflowCondition.wf_code
                )
                existWorkflowStepCode = await models.WorkflowStep.findOne({
                    where: { wf_step_code: new_wf_step_code },
                })
            } while (existWorkflowStepCode)

            await models.WorkflowStep.create(
                {
                    wf_step_code: new_wf_step_code,
                    wfc_code: newWorkflowCondition.wfc_code,
                    action: workflowStep.action,
                    description: workflowStep.description,
                    next_step: workflowStep.next_step ?? null,
                    top: workflowStep.top ?? null,
                    left: workflowStep.left ?? null,
                },
                {
                    transaction,
                    req,
                    models,
                }
            )

            changeCode[workflowStep.wf_step_code] = new_wf_step_code
            newStepCodes.push(new_wf_step_code)

            if (dataWorkflowStep.workflow_scripts) {
                await models.WorkflowScript.create(
                    {
                        wf_step_code: new_wf_step_code,
                        script_code:
                            dataWorkflowStep.workflow_scripts.script_code,
                    },
                    {
                        transaction,
                        req,
                        models,
                    }
                )
            }

            if (dataWorkflowStep.workflow_queries) {
                await models.WorkflowQuery.create(
                    {
                        wf_step_code: new_wf_step_code,
                        query: dataWorkflowStep.workflow_queries.query,
                    },
                    {
                        transaction,
                        req,
                        models,
                    }
                )
            }

            if (dataWorkflowStep.workflow_update_values) {
                await models.WorkflowUpdateValue.create(
                    {
                        wf_step_code: new_wf_step_code,
                        table_object_code:
                            dataWorkflowStep.workflow_update_values
                                .table_object_code,
                        key: dataWorkflowStep.workflow_update_values.key,
                        column: dataWorkflowStep.workflow_update_values.column,
                        value: dataWorkflowStep.workflow_update_values.value,
                    },
                    {
                        transaction,
                        req,
                        models,
                    }
                )
            }

            if (dataWorkflowStep.workflow_approvals) {
                await models.WorkflowApproval.create(
                    {
                        wf_step_code: new_wf_step_code,
                        task_code:
                            dataWorkflowStep.workflow_approvals.task_code,
                        key: dataWorkflowStep.workflow_approvals.key,
                        to: dataWorkflowStep.workflow_approvals.to,
                        approve:
                            dataWorkflowStep.workflow_approvals.approve ?? null,
                        send_back:
                            dataWorkflowStep.workflow_approvals.send_back ??
                            null,
                        reject:
                            dataWorkflowStep.workflow_approvals.reject ?? null,
                    },
                    {
                        transaction,
                        req,
                        models,
                    }
                )
            }

            if (dataWorkflowStep.workflow_notifications) {
                await models.WorkflowNotification.create(
                    {
                        wf_step_code: new_wf_step_code,
                        mail_template_code:
                            dataWorkflowStep.workflow_notifications
                                .mail_template_code,
                        notification_template_code:
                            dataWorkflowStep.workflow_notifications
                                .notification_template_code,
                        send_wa:
                            dataWorkflowStep.workflow_notifications.send_wa ??
                            null,
                        key: dataWorkflowStep.workflow_notifications.key,
                        to: dataWorkflowStep.workflow_notifications.to,
                    },
                    {
                        transaction,
                        req,
                        models,
                    }
                )
            }
        }

        for (const [oldCode, newCode] of Object.entries(changeCode)) {
            await models.WorkflowStep.update(
                {
                    next_step: newCode,
                },
                {
                    where: { wfc_code: wfc_code, next_step: oldCode },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )

            await models.WorkflowApproval.update(
                {
                    approve: newCode,
                },
                {
                    where: {
                        wf_step_code: {
                            [Op.in]: newStepCodes,
                        },
                        approve: oldCode,
                    },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )

            await models.WorkflowApproval.update(
                {
                    send_back: newCode,
                },
                {
                    where: {
                        wf_step_code: {
                            [Op.in]: newStepCodes,
                        },
                        send_back: oldCode,
                    },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )

            await models.WorkflowApproval.update(
                {
                    reject: newCode,
                },
                {
                    where: {
                        wf_step_code: {
                            [Op.in]: newStepCodes,
                        },
                        reject: oldCode,
                    },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )
        }

        await transaction.commit()

        return newWorkflowCondition
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

function generateUniqueWFCPCode(wfc_code) {
    const randomNumber = Math.floor(1 + Math.random() * 999)
    const formattedNumber = String(randomNumber).padStart(3, "0")
    return `${wfc_code}-P${formattedNumber}`
}

exports.createWorkflowConditionParam = async (req) => {
    const { condition_params } = req.body
    const transaction = await sequelize.transaction()
    let response = []

    const workflowCondition = await models.WorkflowCondition.findOne({
        where: {
            wf_code: req.params.code,
            wfc_code: req.params.wfc_code,
        },
    })

    if (!workflowCondition) {
        const err = new Error("workflow condition not found");
        err.statusCode = 404;
        throw err;
    }

    const wfcpCodes = await models.WorkflowConditionParam.findAll({
        attributes: ["wfcp_code"],
        where: {
            wfc_code: workflowCondition.wfc_code,
        },
    })
    const wfcpCodeArray = wfcpCodes.map((param) => param.wfcp_code)

    try {
        await models.WorkflowConditionParamValue.destroy({
            where: {
                wfcp_code: {
                    [Op.in]: wfcpCodeArray,
                },
            },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        await models.WorkflowConditionParam.destroy({
            where: {
                wfcp_code: {
                    [Op.in]: wfcpCodeArray,
                },
            },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        let wfcp_codes = []

        for (const condition_param of condition_params) {
            let wfcp_code
            let existWorkflowConditionParam
            const { param, values } = condition_param

            do {
                wfcp_code = generateUniqueWFCPCode(req.params.wfc_code)
                existWorkflowConditionParam =
                    await models.WorkflowConditionParam.findOne({
                        where: { wfcp_code },
                    })
            } while (
                existWorkflowConditionParam ||
                wfcp_codes.includes(wfcp_code)
            )

            wfcp_codes.push(wfcp_code)

            const newWorkflowConditionParam =
                await models.WorkflowConditionParam.create(
                    {
                        wfc_code: req.params.wfc_code,
                        wfcp_code,
                        param,
                    },
                    {
                        transaction,
                        req,
                        models,
                    }
                )

            if (!newWorkflowConditionParam) {
                throw new Error("Workflow condition param failed to create")
            }

            if (values && values.length > 0) {
                const paramValues = values.map((value) => ({
                    wfcp_code,
                    operation: value.operation,
                    from: value.from,
                    to: value.to ?? null,
                }))

                await models.WorkflowConditionParamValue.bulkCreate(
                    paramValues,
                    {
                        transaction,
                        req,
                        models,
                    }
                )
            }

            response.push(newWorkflowConditionParam)
        }

        await transaction.commit()

        return response
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.listWorkflowConditionParam = async (req) => {
    const query = {
        where: {
            wfc_code: req.params.wfc_code,
        },
        include: [
            {
                model: models.WorkflowConditionParamValue,
                as: "values",
                attributes: ["operation", "from", "to"],
            },
        ],
        distinct: true,
    }

    return await pagination(models.WorkflowConditionParam, query, req)
}

exports.getWorkflowConditionParam = async (wfc_code, wfcp_code) => {
    const workflowConditionParam = await models.WorkflowConditionParam.findOne({
        where: {
            wfc_code: wfc_code,
            wfcp_code: wfcp_code,
        },
        include: [
            {
                model: models.WorkflowConditionParamValue,
                as: "values",
                attributes: ["operation", "from", "to"],
            },
        ],
        distinct: true,
    })

    if (workflowConditionParam) {
        return workflowConditionParam
    } else {
        const err = new Error("workflow condition param not found");
        err.statusCode = 404;
        throw err;
    }
}

exports.updateWorkflowConditionParam = async (req) => {
    const { param, values } = req.body
    const transaction = await sequelize.transaction()

    const workflowConditionParam = await models.WorkflowConditionParam.findOne({
        where: {
            wfc_code: req.params.wfc_code,
            wfcp_code: req.params.wfcp_code,
        },
    })

    if (!workflowConditionParam) {
        const err = new Error("workflow condition param not found");
        err.statusCode = 404;
        throw err;
    }

    try {
        const [updated, [updatedWorkflowConditionParam]] =
            await models.WorkflowConditionParam.update(
                {
                    param,
                },
                {
                    where: { wfcp_code: workflowConditionParam.wfcp_code },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )

        await models.WorkflowConditionParamValue.destroy({
            where: { wfcp_code: workflowConditionParam.wfcp_code },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        if (values && values.length > 0) {
            const paramValues = values.map((value) => ({
                wfcp_code: workflowConditionParam.wfcp_code,
                operation: value.operation,
                from: value.from,
                to: value.to ?? null,
            }))

            await models.WorkflowConditionParamValue.bulkCreate(paramValues, {
                transaction,
                req,
                models,
            })
        }

        if (updated === 0 && !updatedWorkflowConditionParam) {
            throw new Error("Failed to update workflow condtion param")
        }

        await transaction.commit()

        return updatedWorkflowConditionParam
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.deleteWorkflowConditionParam = async (req) => {
    const wfc_code = req.params.wfc_code
    const wfcp_code = req.params.wfcp_code
    const transaction = await sequelize.transaction()

    try {
        await models.WorkflowConditionParamValue.destroy({
            where: { wfcp_code: wfcp_code },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        const deleted = await models.WorkflowConditionParam.destroy({
            where: { wfc_code: wfc_code, wfcp_code: wfcp_code },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        if (!deleted) {
            throw new Error(
                "workflow condition param not found or already deleted"
            )
        }

        await transaction.commit()

        return { message: "workflow condition param deleted successfully" }
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}
