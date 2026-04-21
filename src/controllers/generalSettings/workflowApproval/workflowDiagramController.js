const workflowDiagramService = require("../../../services/generalSettings/workflowApproval/workflowDiagramService")
const { success, fail } = require("../../../utils/response")
const validate = require("../../../middlewares/validationMiddleware")

exports.updateWorkflowDiagram = [
    validate,
    async (req, res, next) => {
        try {
            const workflowStep =
                await workflowDiagramService.updateWorkflowDiagram(req)
            success(
                res,
                200,
                "workflow diagram updated successfully",
                workflowStep
            )
        } catch (error) {
            next(error)
        }
    },
]

exports.getWorkflowDiagram = async (req, res, next) => {
    try {
        const workflowStep = await workflowDiagramService.getWorkflowDiagram(
            req.params.code,
            req.params.wfc_code
        )

        success(
            res,
            200,
            "workflow diagram retrieved successfully",
            workflowStep
        )
    } catch (error) {
        next(error)
    }
}
