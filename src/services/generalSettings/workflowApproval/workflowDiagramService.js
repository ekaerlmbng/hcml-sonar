const { Op, where, or } = require("sequelize")
const models = require("../../../models")
const { sequelize } = require("../../../config/database")

exports.updateWorkflowDiagram = async (req) => {
    const { nodes, edges } = req.body
    const wfc_code = req.params.wfc_code
    const transaction = await sequelize.transaction()

    try {
        const makeNullWorkflowApprovals = await models.WorkflowApproval.findAll(
            {
                include: {
                    model: models.WorkflowStep,
                    as: "workflow_steps",
                    where: { wfc_code },
                },
            }
        )

        for (const makeNullWorkflowApproval of makeNullWorkflowApprovals) {
            await models.WorkflowApproval.update(
                {
                    approve: null,
                    send_back: null,
                    reject: null,
                },
                {
                    where: { id: makeNullWorkflowApproval.id },
                    returning: true,
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                }
            )
        }

        await models.WorkflowStep.update(
            {
                next_step: null,
                top: null,
                left: null,
            },
            {
                where: { wfc_code },
                returning: true,
                transaction,
                individualHooks: true,
                req,
                models,
            }
        )

        let workflowSteps = {}

        for (const [index, node] of nodes.entries()) {
            if (!node.id) {
                throw new Error("node id is required")
            }

            const workflowStepNode = await models.WorkflowStep.findOne({
                where: {
                    wfc_code,
                    wf_step_code: node.id,
                },
                transaction,
            })

            if (!workflowStepNode) {
                throw new Error(`workflow step ${node.id} not found`)
            }

            if (index === 0 && workflowStepNode.action !== "start") {
                throw new Error("first node must be start")
            }

            if (
                index === nodes.length - 1 &&
                workflowStepNode.action !== "finish"
            ) {
                throw new Error("last node must be finish")
            }

            if (!node.position) {
                throw new Error("node position is required")
            }

            if (!node.position.x) {
                throw new Error("node position x is required")
            }

            if (!node.position.y) {
                throw new Error("node position y is required")
            }

            workflowStepNode.left = node.position.x
            workflowStepNode.top = node.position.y

            workflowSteps[workflowStepNode.wf_step_code] = workflowStepNode
        }

        let workflowApprovals = {}

        for (const edge of edges) {
            if (!edge.source) {
                throw new Error("edge source is required")
            }

            if (!workflowSteps[edge.source]) {
                throw new Error(
                    `workflow step source ${edge.source} not found in nodes`
                )
            }

            if (!edge.target) {
                throw new Error("edge target is required")
            }

            if (!workflowSteps[edge.target]) {
                throw new Error(
                    `workflow step target ${edge.target} not found in nodes`
                )
            }

            if (workflowSteps[edge.source].action === "approval") {
                if (
                    edge.label != "Approve" &&
                    edge.label != "Send Back" &&
                    edge.label != "Reject"
                ) {
                    workflowSteps[edge.source].next_step = edge.target
                    continue
                }

                if (workflowApprovals[edge.source]) {
                    if (edge.label === "Approve") {
                        workflowApprovals[edge.source].approve = edge.target
                    } else if (edge.label === "Send Back") {
                        workflowApprovals[edge.source].send_back = edge.target
                    } else if (edge.label === "Reject") {
                        workflowApprovals[edge.source].reject = edge.target
                    } else {
                        continue
                    }
                } else {
                    const workflowApproval =
                        await models.WorkflowApproval.findOne({
                            where: {
                                wf_step_code: edge.source,
                            },
                            transaction,
                        })

                    if (!workflowApproval) {
                        throw new Error(
                            `workflow approval ${
                                workflowSteps[edge.source].wf_step_code
                            } not found`
                        )
                    }

                    if (edge.label === "Approve") {
                        workflowApproval.approve = edge.target
                    } else if (edge.label === "Send Back") {
                        workflowApproval.send_back = edge.target
                    } else if (edge.label === "Reject") {
                        workflowApproval.reject = edge.target
                    } else {
                        continue
                    }

                    workflowApprovals[edge.source] = workflowApproval
                }
            } else {
                workflowSteps[edge.source].next_step = edge.target
            }
        }

        for (const workflowApprovalCode in workflowApprovals) {
            const workflowApproval = workflowApprovals[workflowApprovalCode]

            const [updateWorkflowApproval, [dataUpdateWorkflowApproval]] =
                await models.WorkflowApproval.update(
                    {
                        approve: workflowApproval.approve ?? null,
                        send_back: workflowApproval.send_back ?? null,
                        reject: workflowApproval.reject ?? null,
                    },
                    {
                        where: {
                            id: workflowApproval.id,
                        },
                        transaction,
                        individualHooks: true,
                        req,
                        models,
                    }
                )

            if (updateWorkflowApproval === 0 && !dataUpdateWorkflowApproval) {
                throw new Error(
                    `Failed to update workflow approvals ${workflowApproval.wf_step_code}`
                )
            }
        }

        for (const workflowStepCode in workflowSteps) {
            const workflowStep = workflowSteps[workflowStepCode]

            const [updateWorkflowStep, [dataUpdatedWorkflowStep]] =
                await models.WorkflowStep.update(
                    {
                        next_step: workflowStep.next_step,
                        top: workflowStep.top,
                        left: workflowStep.left,
                    },
                    {
                        where: { id: workflowStep.id },
                        transaction,
                        individualHooks: true,
                        req,
                        models,
                    }
                )

            if (updateWorkflowStep === 0 && !dataUpdatedWorkflowStep) {
                throw new Error(
                    `Failed to update workflow step ${workflowStep.wf_step_code}`
                )
            }
        }

        await transaction.commit()

        return null
    } catch (error) {
        // Rollback the transaction
        await transaction.rollback()

        throw error
    }
}

exports.getWorkflowDiagram = async (code, wfc_code) => {
    let nodes = []
    let edges = []

    const workflowSteps = await models.WorkflowStep.findAll({
        where: {
            wfc_code: wfc_code,
            top: {
                [Op.not]: null,
            },
            left: {
                [Op.not]: null,
            },
        },
        include: [
            {
                model: models.WorkflowApproval,
                as: "workflow_approvals",
            },
        ],
        order: [
            ["top", "ASC"],
            ["left", "ASC"],
        ],
        distinct: true,
    })

    if (!workflowSteps) {
        throw new Error("workflow step not found")
    }

    const start = workflowSteps.find((item) => item.action == "start")

    const ordered = {}
    let currents = []

    if (start != null) {
        currents.push(start)
    }

    while (currents.length > 0) {
        let nextSteps = []

        for (const current of currents) {
            if (!ordered[current.wf_step_code]) {
                ordered[current.wf_step_code] = current
            }

            if (current.next_step && !ordered[current.next_step]) {
                nextSteps.push(current.next_step)
            } else {
                if (current.workflow_approvals[0]) {
                    if (
                        current.workflow_approvals[0].approve &&
                        !ordered[current.workflow_approvals[0].approve]
                    ) {
                        nextSteps.push(current.workflow_approvals[0].approve)
                    }

                    if (
                        current.workflow_approvals[0].send_back &&
                        !ordered[current.workflow_approvals[0].send_back]
                    ) {
                        nextSteps.push(current.workflow_approvals[0].send_back)
                    }

                    if (
                        current.workflow_approvals[0].reject &&
                        !ordered[current.workflow_approvals[0].reject]
                    ) {
                        nextSteps.push(current.workflow_approvals[0].reject)
                    }
                }
            }
        }

        currents = []

        if (nextSteps.length > 0) {
            for (const nextStep of nextSteps) {
                if (!ordered[nextStep]) {
                    currents.push(
                        workflowSteps.find(
                            (item) => item.wf_step_code === nextStep
                        )
                    )
                }
            }
        } else {
            for (const workflowStep of workflowSteps) {
                if (!ordered[workflowStep.wf_step_code]) {
                    currents.push(workflowStep)
                    break
                }
            }
        }
    }

    for (const [index, order] of Object.entries(ordered)) {
        const node = {
            id: order.wf_step_code,
            type:
                order.action === "start"
                    ? "input"
                    : order.action === "finish"
                    ? "output"
                    : "default",
            position: { y: order.top, x: order.left },
            data: { label: order.description },
            nodeFor: order.action === "approval" ? "approval" : null,
        }

        nodes.push(node)

        if (order.next_step) {
            const edge = {
                type: "default",
                source: order.wf_step_code,
                target: order.next_step,
                data: {},
                label: "",
                style: {},
            }

            edges.push(edge)
        } else if (order.workflow_approvals[0]) {
            if (order.workflow_approvals[0].approve) {
                const edge = {
                    type: "default",
                    source: order.wf_step_code,
                    target: order.workflow_approvals[0].approve,
                    data: {},
                    label: "Approve",
                    style: { stroke: "green" },
                    labelStyle: { fill: "green" },
                }

                edges.push(edge)
            }

            if (order.workflow_approvals[0].send_back) {
                const edge = {
                    type: "default",
                    source: order.wf_step_code,
                    target: order.workflow_approvals[0].send_back,
                    data: {},
                    label: "Send Back",
                    style: { stroke: "orange" },
                    labelStyle: { fill: "orange" },
                }

                edges.push(edge)
            }

            if (order.workflow_approvals[0].reject) {
                const edge = {
                    type: "default",
                    source: order.wf_step_code,
                    target: order.workflow_approvals[0].reject,
                    data: {},
                    label: "Reject",
                    style: { stroke: "red" },
                    labelStyle: { fill: "red" },
                }

                edges.push(edge)
            }
        }
    }

    for (const workflowStep of workflowSteps) {
        if (!ordered[workflowStep.wf_step_code]) {
            const node = {
                id: workflowStep.wf_step_code,
                type:
                    workflowStep.action === "start"
                        ? "input"
                        : workflowStep.action === "finish"
                        ? "output"
                        : "default",
                position: { y: workflowStep.top, x: workflowStep.left },
                data: { label: workflowStep.description },
                nodeFor: workflowStep.action === "approval" ? "approval" : null,
            }

            nodes.push(node)
        }
    }

    const response = {
        nodes: nodes,
        edges: edges,
    }

    return response
}
