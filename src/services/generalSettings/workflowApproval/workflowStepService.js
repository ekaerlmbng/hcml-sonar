const { Op, where } = require("sequelize")
const models = require("../../../models")
const pagination = require("../../../utils/pagination")
const { sequelize } = require("../../../config/database")

function generateUniqueWFSCode(wf_code) {
    const randomNumber = Math.floor(1 + Math.random() * 999)
    const formattedNumber = String(randomNumber).padStart(3, "0")
    return `${wf_code}-S${formattedNumber}`
}

exports.createWorkflowConditionStep = async (req) => {
    const { action, description, action_value } = req.body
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
        let wf_step_code
        let existWorkflowStep
        do {
            wf_step_code = generateUniqueWFSCode(workflowCondition.wf_code)
            existWorkflowStep = await models.WorkflowStep.findOne({
                where: { wf_step_code },
            })
        } while (existWorkflowStep)

        const workflowStep = await models.WorkflowStep.create(
            {
                wf_step_code,
                wfc_code: req.params.wfc_code,
                action,
                description,
            },
            {
                transaction,
                req,
                models,
            }
        )

        switch (action) {
            case "script":
                if (!action_value.script_code) {
                    const err = new Error("script code is required");
                    err.statusCode = 400;
                    throw err;
                }

                const script = await models.Script.findOne({
                    where: { script_code: action_value.script_code },
                })

                if (!script) {
                    const err = new Error("script not found");
                    err.statusCode = 404;
                    throw err;
                }

                const workflow_scripts = await models.WorkflowScript.create(
                    {
                        wf_step_code,
                        script_code: script.script_code,
                    },
                    {
                        transaction,
                        req,
                        models,
                    }
                )

                if (!workflow_scripts) {
                    throw new Error("failed to created workflow scripts")
                }

                workflowStep.setDataValue("workflow_scripts", workflow_scripts)

                break

            case "query":
                if (!action_value.query) {
                    const err = new Error("query is required");
                    err.statusCode = 400;
                    throw err;
                }

                const workflow_queries = await models.WorkflowQuery.create(
                    {
                        wf_step_code,
                        query: action_value.query,
                    },
                    {
                        transaction,
                        req,
                        models,
                    }
                )

                if (!workflow_queries) {
                    throw new Error("failed to created workflow queries")
                }

                workflowStep.setDataValue("workflow_queries", workflow_queries)

                break

            case "update_value":
                if (!action_value.table_object_code) {
                    const err = new Error("table object code is required");
                    err.statusCode = 400;
                    throw err;
                }

                const tableObject = await models.TableObject.findOne({
                    where: {
                        table_object_code: action_value.table_object_code,
                    },
                })

                if (!tableObject) {
                    const err = new Error("table object not found");
                    err.statusCode = 404;
                    throw err;
                }

                if (!action_value.key) {
                    const err = new Error("key is required");
                    err.statusCode = 400;
                    throw err;
                }

                if (!action_value.column) {
                    const err = new Error("column is required");
                    err.statusCode = 400;
                    throw err;
                }

                if (!action_value.value) {
                    const err = new Error("value is required");
                    err.statusCode = 400;
                    throw err;
                }

                const workflow_update_values =
                    await models.WorkflowUpdateValue.create(
                        {
                            wf_step_code,
                            table_object_code: tableObject.table_object_code,
                            key: action_value.key,
                            column: action_value.column,
                            value: action_value.value,
                        },
                        {
                            transaction,
                            req,
                            models,
                        }
                    )

                if (!workflow_update_values) {
                    throw new Error("failed to created workflow update values")
                }

                workflowStep.setDataValue(
                    "workflow_update_values",
                    workflow_update_values
                )

                break

            case "approval":
                if (!action_value.task_code) {
                    const err = new Error("task_code is required");
                    err.statusCode = 400;
                    throw err;
                }

                const task = await models.Task.findOne({
                    where: {
                        task_code: action_value.task_code,
                    },
                })

                if (!task) {
                    const err = new Error("task not found");
                    err.statusCode = 404;
                    throw err;
                }

                if (!action_value.key) {
                    const err = new Error("key is required");
                    err.statusCode = 400;
                    throw err;
                }

                if (!action_value.to) {
                    const err = new Error("to is required");
                    err.statusCode = 400;
                    throw err;
                }

                const workflow_approvals = await models.WorkflowApproval.create(
                    {
                        wf_step_code,
                        task_code: task.task_code,
                        key: action_value.key,
                        to: action_value.to,
                    },
                    {
                        transaction,
                        req,
                        models,
                    }
                )

                if (!workflow_approvals) {
                    throw new Error("failed to created workflow approvals")
                }

                workflowStep.setDataValue(
                    "workflow_approvals",
                    workflow_approvals
                )

                break

            case "notification":
                if (
                    !action_value.mail_template_code &&
                    !action_value.notification_template_code
                ) {
                    const err = new Error("Either mail_template_code or notification_template_code must be provided");
                    err.statusCode = 400;
                    throw err;
                }

                let mailTemplate = null
                if (action_value.mail_template_code != null) {
                    mailTemplate = await models.MailTemplate.findOne({
                        where: {
                            mail_template_code: action_value.mail_template_code,
                        },
                    })

                    if (!mailTemplate) {
                        const err = new Error("mail template not found");
                        err.statusCode = 404;
                        throw err;
                    }
                }

                let notificationTemplate = null
                let send_wa = null
                if (action_value.notification_template_code != null) {
                    notificationTemplate =
                        await models.NotificationTemplate.findOne({
                            where: {
                                notification_template_code:
                                    action_value.notification_template_code,
                            },
                        })

                    if (!notificationTemplate) {
                        const err = new Error("notification template not found");
                        err.statusCode = 404;
                        throw err;
                    }

                    send_wa = action_value.send_wa ?? null
                }

                if (!action_value.key) {
                    const err = new Error("key is required");
                    err.statusCode = 400;
                    throw err;
                }

                if (!action_value.to) {
                    const err = new Error("to is required");
                    err.statusCode = 400;
                    throw err;
                }

                const workflow_notifications =
                    await models.WorkflowNotification.create(
                        {
                            wf_step_code,
                            mail_template_code:
                                mailTemplate == null
                                    ? null
                                    : mailTemplate.mail_template_code,
                            notification_template_code:
                                notificationTemplate == null
                                    ? null
                                    : notificationTemplate.notification_template_code,
                            send_wa: send_wa ?? null,
                            key: action_value.key,
                            to: action_value.to,
                        },
                        {
                            transaction,
                            req,
                            models,
                        }
                    )

                if (!workflow_notifications) {
                    throw new Error("failed to created workflow notifications")
                }

                workflowStep.setDataValue(
                    "workflow_notifications",
                    workflow_notifications
                )

                break

            default:
                throw new Error("invalid action type")
                break
        }

        await transaction.commit()

        return workflowStep
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.listWorkflowConditionStep = async (req) => {
    const { description } = req.query

    const whereClause = {}

    if (description) {
        whereClause[Op.or] = [
            { description: { [Op.iLike]: `%${description}%` } },
        ]
    }

    whereClause.wfc_code = req.params.wfc_code

    const query = {
        where: whereClause,
        order: [['description', 'ASC']],
        include: [
            {
                model: models.WorkflowScript,
                as: "workflow_scripts",
            },
            {
                model: models.WorkflowQuery,
                as: "workflow_queries",
            },
            {
                model: models.WorkflowUpdateValue,
                as: "workflow_update_values",
            },
            {
                model: models.WorkflowApproval,
                as: "workflow_approvals",
            },
            {
                model: models.WorkflowNotification,
                as: "workflow_notifications",
            },
        ],
    }

    const data = await pagination(models.WorkflowStep, query, req)

    data.data = data.data.map((workflowStep) => {
        const stepData = { ...workflowStep.get({ plain: true }) }

        Object.keys(stepData).forEach((key) => {
            if (
                stepData[key] === null &&
                (key === "workflow_scripts" ||
                key === "workflow_queries" ||
                key === "workflow_update_values" ||
                key === "workflow_approvals" ||
                key === "workflow_notifications")
            ) {
                delete stepData[key]
            }
        })

        return stepData
    })

    return data
}

getDataWorkfloStep = async (wfc_code, wf_step_code) => {
    const workflowStep = await models.WorkflowStep.findOne({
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

    const workflowStepData = workflowStep.get({ plain: true })
    Object.keys(workflowStepData).forEach((key) => {
        if (
            workflowStepData[key] === null &&
            (key === "workflow_scripts" ||
                key === "workflow_queries" ||
                key === "workflow_update_values" ||
                key === "workflow_approvals" ||
                key === "workflow_notifications")
        ) {
            delete workflowStepData[key]
        }
    })

    return workflowStepData
}

exports.getWorkflowConditionStep = async (wfc_code, wf_step_code) => {
    const workflowStep = await getDataWorkfloStep(wfc_code, wf_step_code)

    if (workflowStep) {
        return workflowStep
    } else {
        const err = new Error("workflow step not found");
        err.statusCode = 404;
        throw err;
    }
}

exports.deleteWorkflowConditionStep = async (req) => {
    const wfc_code = req.params.wfc_code
    const wf_step_code = req.params.wf_step_code
    const transaction = await sequelize.transaction()

    try {
        const workflowStep = await getDataWorkfloStep(wfc_code, wf_step_code)

        if (!workflowStep) {
            const err = new Error("workflow step not found");
            err.statusCode = 404;
            throw err;
        }

        if (workflowStep.action == "start" || workflowStep.action == "finish") {
            const err = new Error("can't delete workflow step action start or finish");
            err.statusCode = 409;
            throw err;
        }

        const useWorkflowStep = await models.WorkflowStep.findAll({
            where: {
                next_step: workflowStep.wf_step_code,
            },
        })

        if (useWorkflowStep.length > 0) {
            throw new Error("this workflow step is being used in the diagram")
        }

        const useWorkflowStepApproval = await models.WorkflowApproval.findAll({
            where: {
                [Op.or]: [
                    { approve: workflowStep.wf_step_code },
                    { reject: workflowStep.wf_step_code },
                    { send_back: workflowStep.wf_step_code },
                ],
            },
        })

        if (useWorkflowStepApproval.length > 0) {
            throw new Error("this workflow step is being used in the diagram")
        }

        if (workflowStep.workflow_scripts.length > 0) {
            await models.WorkflowScript.destroy({
                where: { wf_step_code: wf_step_code },
                transaction,
                individualHooks: true,
                req,
                models,
            })
        }

        if (workflowStep.workflow_queries.length > 0) {
            await models.WorkflowQuery.destroy({
                where: { wf_step_code: wf_step_code },
                transaction,
                individualHooks: true,
                req,
                models,
            })
        }

        if (workflowStep.workflow_update_values.length > 0) {
            await models.WorkflowUpdateValue.destroy({
                where: { wf_step_code: wf_step_code },
                transaction,
                individualHooks: true,
                req,
                models,
            })
        }

        if (workflowStep.workflow_approvals.length > 0) {
            await models.WorkflowApproval.destroy({
                where: { wf_step_code: wf_step_code },
                transaction,
                individualHooks: true,
                req,
                models,
            })
        }

        if (workflowStep.workflow_notifications.length > 0) {
            await models.WorkflowNotification.destroy({
                where: { wf_step_code: wf_step_code },
                transaction,
                individualHooks: true,
                req,
                models,
            })
        }

        const deleted = await models.WorkflowStep.destroy({
            where: { wf_step_code: wf_step_code },
            transaction,
            individualHooks: true,
            req,
            models,
        })

        if (!deleted) {
            throw new Error("workflow step not found or already deleted")
        }

        await transaction.commit()

        return { message: "workflow step deleted successfully" }
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.copyWorkflowConditionStep = async (req) => {
    const { description } = req.body
    const wfc_code = req.params.wfc_code
    const wf_step_code = req.params.wf_step_code
    const transaction = await sequelize.transaction()

    try {
        const workflowStep = await getDataWorkfloStep(wfc_code, wf_step_code)

        if (!workflowStep) {
            throw new Error("workflow step not found")
        }

        let new_wf_step_code
        let existWorkflowStepCode
        do {
            new_wf_step_code = generateUniqueWFSCode(
                workflowStep.workflow_conditions.wf_code
            )
            existWorkflowStepCode = await models.WorkflowStep.findOne({
                where: { wf_step_code: new_wf_step_code },
            })
        } while (existWorkflowStepCode)

        const newWorkflowStep = await models.WorkflowStep.create(
            {
                wf_step_code: new_wf_step_code,
                wfc_code: workflowStep.wfc_code,
                action: workflowStep.action,
                description,
            },
            {
                transaction,
                req,
                models,
            }
        )

        if (workflowStep.workflow_scripts.length > 0) {
            const workflow_scripts = await models.WorkflowScript.create(
                {
                    wf_step_code: new_wf_step_code,
                    script_code: workflowStep.workflow_scripts[0].script_code,
                },
                {
                    transaction,
                    req,
                    models,
                }
            )

            if (!workflow_scripts) {
                throw new Error("failed to created workflow scripts")
            }

            newWorkflowStep.setDataValue("workflow_scripts", workflow_scripts)
        }

        if (workflowStep.workflow_queries.length > 0) {
            const workflow_queries = await models.WorkflowQuery.create(
                {
                    wf_step_code: new_wf_step_code,
                    query: workflowStep.workflow_queries[0].query,
                },
                {
                    transaction,
                    req,
                    models,
                }
            )

            if (!workflow_queries) {
                throw new Error("failed to created workflow queries")
            }

            newWorkflowStep.setDataValue("workflow_queries", workflow_queries)
        }

        if (workflowStep.workflow_update_values.length > 0) {
            const workflow_update_values =
                await models.WorkflowUpdateValue.create(
                    {
                        wf_step_code: new_wf_step_code,
                        table_object_code:
                            workflowStep.workflow_update_values[0]
                                .table_object_code,
                        key: workflowStep.workflow_update_values[0].key,
                        column: workflowStep.workflow_update_values[0].column,
                        value: workflowStep.workflow_update_values[0].value,
                    },
                    {
                        transaction,
                        req,
                        models,
                    }
                )

            if (!workflow_update_values) {
                throw new Error("failed to created workflow update values")
            }

            newWorkflowStep.setDataValue(
                "workflow_update_values",
                workflow_update_values
            )
        }

        if (workflowStep.workflow_approvals.length > 0) {
            const workflow_approvals = await models.WorkflowApproval.create(
                {
                    wf_step_code: new_wf_step_code,
                    task_code: workflowStep.workflow_approvals[0].task_code,
                    key: workflowStep.workflow_approvals[0].key,
                    to: workflowStep.workflow_approvals[0].to,
                },
                {
                    transaction,
                    req,
                    models,
                }
            )

            if (!workflow_approvals) {
                throw new Error("failed to created workflow approvals")
            }

            newWorkflowStep.setDataValue(
                "workflow_approvals",
                workflow_approvals
            )
        }

        if (workflowStep.workflow_notifications.length > 0) {
            const workflow_notifications =
                await models.WorkflowNotification.create(
                    {
                        wf_step_code: new_wf_step_code,
                        mail_template_code:
                            workflowStep.workflow_notifications[0]
                                .mail_template_code,
                        notification_template_code:
                            workflowStep.workflow_notifications[0]
                                .notification_template_code,
                        send_wa:
                            workflowStep.workflow_notifications[0].send_wa ??
                            null,
                        key: workflowStep.workflow_notifications[0].key,
                        to: workflowStep.workflow_notifications[0].to,
                    },
                    {
                        transaction,
                        req,
                        models,
                    }
                )

            if (!workflow_notifications) {
                throw new Error("failed to created workflow notifications")
            }

            newWorkflowStep.setDataValue(
                "workflow_notifications",
                workflow_notifications
            )
        }

        await transaction.commit()

        return newWorkflowStep
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.updateWorkflowConditionStep = async (req) => {
    const { action, description, action_value } = req.body
    const wfc_code = req.params.wfc_code
    const wf_step_code = req.params.wf_step_code
    const transaction = await sequelize.transaction()

    try {
        const workflowStep = await getDataWorkfloStep(wfc_code, wf_step_code)

        if (!workflowStep) {
            throw new Error("workflow step not found")
        }

        if (
            workflowStep.action === "start" ||
            workflowStep.action === "finish"
        ) {
            throw new Error("can not update this workflow step")
        }

        const [updated, [updatedWorkflowStep]] =
            await models.WorkflowStep.update(
                {
                    action,
                    description,
                },
                {
                    where: { wf_step_code: workflowStep.wf_step_code },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )

        let updateAction = false

        if (workflowStep.workflow_scripts.length > 0) {
            if (action == "script") {
                updateAction = true
            } else {
                if (action == "approval") {
                    const useWorkflowStep = await models.WorkflowStep.findAll({
                        where: {
                            next_step: workflowStep.wf_step_code,
                        },
                    })

                    if (useWorkflowStep.length > 0) {
                        throw new Error(
                            "can't change action type to action, this workflow step is being used in the diagram"
                        )
                    }

                    await models.WorkflowApproval.destroy({
                        where: { wf_step_code: wf_step_code },
                        transaction,
                        individualHooks: true,
                        req,
                        models,
                    })
                }

                await models.WorkflowScript.destroy({
                    where: { wf_step_code: wf_step_code },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                })
            }
        }

        if (workflowStep.workflow_queries.length > 0) {
            if (action == "query") {
                updateAction = true
            } else {
                if (action == "approval") {
                    const useWorkflowStep = await models.WorkflowStep.findAll({
                        where: {
                            next_step: workflowStep.wf_step_code,
                        },
                    })

                    if (useWorkflowStep.length > 0) {
                        throw new Error(
                            "can't change action type to action, this workflow step is being used in the diagram"
                        )
                    }

                    await models.WorkflowApproval.destroy({
                        where: { wf_step_code: wf_step_code },
                        transaction,
                        individualHooks: true,
                        req,
                        models,
                    })
                }

                await models.WorkflowQuery.destroy({
                    where: { wf_step_code: wf_step_code },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                })
            }
        }

        if (workflowStep.workflow_update_values.length > 0) {
            if (action == "update_value") {
                updateAction = true
            } else {
                if (action == "approval") {
                    const useWorkflowStep = await models.WorkflowStep.findAll({
                        where: {
                            next_step: workflowStep.wf_step_code,
                        },
                    })

                    if (useWorkflowStep.length > 0) {
                        throw new Error(
                            "can't change action type to action, this workflow step is being used in the diagram"
                        )
                    }

                    await models.WorkflowApproval.destroy({
                        where: { wf_step_code: wf_step_code },
                        transaction,
                        individualHooks: true,
                        req,
                        models,
                    })
                }

                await models.WorkflowUpdateValue.destroy({
                    where: { wf_step_code: wf_step_code },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                })
            }
        }

        if (workflowStep.workflow_approvals.length > 0) {
            if (action == "approval") {
                updateAction = true
            } else {
                const useWorkflowStep = await models.WorkflowStep.findAll({
                    where: {
                        next_step: workflowStep.wf_step_code,
                    },
                })

                if (useWorkflowStep.length > 0) {
                    throw new Error(
                        "can't change action type, this workflow step is being used in the diagram"
                    )
                }

                const useWorkflowStepApproval =
                    await models.WorkflowApproval.findAll({
                        where: {
                            [Op.or]: [
                                { approve: workflowStep.wf_step_code },
                                { reject: workflowStep.wf_step_code },
                                { send_back: workflowStep.wf_step_code },
                            ],
                        },
                    })

                if (useWorkflowStepApproval.length > 0) {
                    throw new Error(
                        "can't change action type, this workflow step is being used in the diagram"
                    )
                }

                await models.WorkflowApproval.destroy({
                    where: { wf_step_code: wf_step_code },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                })
            }
        }

        if (workflowStep.workflow_notifications.length > 0) {
            if (action == "notification") {
                updateAction = true
            } else {
                if (action == "approval") {
                    const useWorkflowStep = await models.WorkflowStep.findAll({
                        where: {
                            next_step: workflowStep.wf_step_code,
                        },
                    })

                    if (useWorkflowStep.length > 0) {
                        throw new Error(
                            "can't change action type to action, this workflow step is being used in the diagram"
                        )
                    }

                    await models.WorkflowApproval.destroy({
                        where: { wf_step_code: wf_step_code },
                        transaction,
                        individualHooks: true,
                        req,
                        models,
                    })
                }
                await models.WorkflowNotification.destroy({
                    where: { wf_step_code: wf_step_code },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                })
            }
        }

        switch (action) {
            case "script":
                if (!action_value.script_code) {
                    throw new Error("script code is required")
                }

                const script = await models.Script.findOne({
                    where: { script_code: action_value.script_code },
                })

                if (!script) {
                    throw new Error("script not found")
                }

                if (updateAction) {
                    const [updatedAction, [updatedWorkflowScript]] =
                        await models.WorkflowScript.update(
                            {
                                script_code: script.script_code,
                            },
                            {
                                where: {
                                    id: workflowStep.workflow_scripts[0].id,
                                },
                                transaction,
                                individualHooks: true,
                                req,
                                models,
                            }
                        )

                    if (updatedAction === 0 && !updatedWorkflowScript) {
                        throw new Error("Failed to update workflow scripts")
                    }
                } else {
                    const workflow_scripts = await models.WorkflowScript.create(
                        {
                            wf_step_code,
                            script_code: script.script_code,
                        },
                        {
                            transaction,
                            req,
                            models,
                        }
                    )

                    if (!workflow_scripts) {
                        throw new Error("failed to created workflow scripts")
                    }

                    updatedWorkflowStep.setDataValue(
                        "workflow_scripts",
                        workflow_scripts
                    )
                }

                break

            case "query":
                if (!action_value.query) {
                    throw new Error("query is required")
                }

                if (updateAction) {
                    const [updatedAction, [updatedWorkflowQuery]] =
                        await models.WorkflowQuery.update(
                            {
                                query: action_value.query,
                            },
                            {
                                where: {
                                    id: workflowStep.workflow_queries[0].id,
                                },
                                transaction,
                                individualHooks: true,
                                req,
                                models,
                            }
                        )

                    if (updatedAction === 0 && !updatedWorkflowQuery) {
                        throw new Error("Failed to update workflow queries")
                    }
                } else {
                    const workflow_queries = await models.WorkflowQuery.create(
                        {
                            wf_step_code,
                            query: action_value.query,
                        },
                        {
                            transaction,
                            req,
                            models,
                        }
                    )

                    if (!workflow_queries) {
                        throw new Error("failed to created workflow queries")
                    }

                    updatedWorkflowStep.setDataValue(
                        "workflow_queries",
                        workflow_queries
                    )
                }

                break

            case "update_value":
                if (!action_value.table_object_code) {
                    throw new Error("table_object_code is required")
                }

                const tableObject = await models.TableObject.findOne({
                    where: {
                        table_object_code: action_value.table_object_code,
                    },
                })

                if (!tableObject) {
                    throw new Error("table object not found")
                }

                if (!action_value.key) {
                    throw new Error("key is required")
                }

                if (!action_value.column) {
                    throw new Error("column is required")
                }

                if (!action_value.value) {
                    throw new Error("value is required")
                }

                if (updateAction) {
                    const [updatedAction, [updatedWorkflowUpdateValue]] =
                        await models.WorkflowUpdateValue.update(
                            {
                                table_object_code:
                                    tableObject.table_object_code,
                                key: action_value.key,
                                column: action_value.column,
                                value: action_value.value,
                            },
                            {
                                where: {
                                    id: workflowStep.workflow_update_values[0]
                                        .id,
                                },
                                transaction,
                                individualHooks: true,
                                req,
                                models,
                            }
                        )

                    if (updatedAction === 0 && !updatedWorkflowUpdateValue) {
                        throw new Error(
                            "Failed to update workflow update values"
                        )
                    }
                } else {
                    const workflow_update_values =
                        await models.WorkflowUpdateValue.create(
                            {
                                wf_step_code,
                                table_object_code:
                                    tableObject.table_object_code,
                                key: action_value.key,
                                column: action_value.column,
                                value: action_value.value,
                            },
                            {
                                transaction,
                                req,
                                models,
                            }
                        )

                    if (!workflow_update_values) {
                        throw new Error(
                            "failed to created workflow update values"
                        )
                    }

                    updatedWorkflowStep.setDataValue(
                        "workflow_update_values",
                        workflow_update_values
                    )
                }

                break

            case "approval":
                if (!action_value.task_code) {
                    throw new Error("task_code is required")
                }

                const task = await models.Task.findOne({
                    where: {
                        task_code: action_value.task_code,
                    },
                })

                if (!task) {
                    throw new Error("task not found")
                }

                if (!action_value.key) {
                    throw new Error("key is required")
                }

                if (!action_value.to) {
                    throw new Error("to is required")
                }

                if (updateAction) {
                    const [updatedAction, [updatedWorkflowApproval]] =
                        await models.WorkflowApproval.update(
                            {
                                task_code: task.task_code,
                                key: action_value.key,
                                to: action_value.to,
                            },
                            {
                                where: {
                                    id: workflowStep.workflow_approvals[0].id,
                                },
                                transaction,
                                individualHooks: true,
                                req,
                                models,
                            }
                        )

                    if (updatedAction === 0 && !updatedWorkflowApproval) {
                        throw new Error("Failed to update workflow approvals")
                    }
                } else {
                    const workflow_approvals =
                        await models.WorkflowApproval.create(
                            {
                                wf_step_code,
                                task_code: task.task_code,
                                key: action_value.key,
                                to: action_value.to,
                                approve: action_value.approve ?? null,
                                send_back: action_value.send_back ?? null,
                                reject: action_value.reject ?? null,
                            },
                            {
                                transaction,
                                req,
                                models,
                            }
                        )

                    if (!workflow_approvals) {
                        throw new Error("failed to created workflow approvals")
                    }

                    updatedWorkflowStep.setDataValue(
                        "workflow_approvals",
                        workflow_approvals
                    )
                }

                break

            case "notification":
                if (
                    !action_value.mail_template_code &&
                    !action_value.notification_template_code
                ) {
                    throw new Error(
                        "please provide either mail_template_code or notification_template_code"
                    )
                }

                let mailTemplate = null
                if (action_value.mail_template_code != null) {
                    mailTemplate = await models.MailTemplate.findOne({
                        where: {
                            mail_template_code: action_value.mail_template_code,
                        },
                    })

                    if (!mailTemplate) {
                        throw new Error("mail template not found")
                    }
                }

                let notificationTemplate = null
                let send_wa = null
                if (action_value.notification_template_code != null) {
                    notificationTemplate =
                        await models.NotificationTemplate.findOne({
                            where: {
                                notification_template_code:
                                    action_value.notification_template_code,
                            },
                        })

                    if (!notificationTemplate) {
                        throw new Error("notification template not found")
                    }

                    send_wa = action_value.send_wa ?? null
                }

                if (!action_value.key) {
                    throw new Error("key is required")
                }

                if (!action_value.to) {
                    throw new Error("to is required")
                }

                if (updateAction) {
                    const [updatedAction, [updatedWorkflowNotification]] =
                        await models.WorkflowNotification.update(
                            {
                                mail_template_code:
                                    mailTemplate == null
                                        ? null
                                        : mailTemplate.mail_template_code,
                                notification_template_code:
                                    notificationTemplate == null
                                        ? null
                                        : notificationTemplate.notification_template_code,
                                send_wa: send_wa ?? null,
                                key: action_value.key,
                                to: action_value.to,
                            },
                            {
                                where: {
                                    id: workflowStep.workflow_notifications[0]
                                        .id,
                                },
                                transaction,
                                individualHooks: true,
                                req,
                                models,
                            }
                        )

                    if (updatedAction === 0 && !updatedWorkflowNotification) {
                        throw new Error(
                            "Failed to update workflow notifications"
                        )
                    }
                } else {
                    const workflow_notifications =
                        await models.WorkflowNotification.create(
                            {
                                wf_step_code,
                                mail_template_code:
                                    mailTemplate == null
                                        ? null
                                        : mailTemplate.mail_template_code,
                                notification_template_code:
                                    notificationTemplate == null
                                        ? null
                                        : notificationTemplate.notification_template_code,
                                send_wa: send_wa ?? null,
                                key: action_value.key,
                                to: action_value.to,
                            },
                            {
                                transaction,
                                req,
                                models,
                            }
                        )

                    if (!workflow_notifications) {
                        throw new Error(
                            "failed to created workflow notifications"
                        )
                    }

                    updatedWorkflowStep.setDataValue(
                        "workflow_notifications",
                        workflow_notifications
                    )
                }

                break

            default:
                throw new Error("invalid action type")
                break
        }

        if (updated === 0 && !updatedWorkflowStep) {
            throw new Error("Failed to update workflow step")
        }

        await transaction.commit()

        return updatedWorkflowStep
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}
