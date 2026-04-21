const express = require("express")
const router = express.Router()
const workflowController = require("../../../controllers/generalSettings/workflowApproval/workflowController")
const workflowStepController = require("../../../controllers/generalSettings/workflowApproval/workflowStepController")
const workflowDiagramController = require("../../../controllers/generalSettings/workflowApproval/workflowDiagramController")

// Middleware ini diperuntukan untuk mengecek apakah user yang sudah login memiliki permission
const permissionMiddleware = require("../../../middlewares/permissionMiddleware")

router.get( "/list", permissionMiddleware(["workflow-view"]), workflowController.getAllWorkflowPagination )
router.post( "/create", permissionMiddleware(["workflow-create"]), workflowController.createWorkflow )
router.get( "/:code", permissionMiddleware(["workflow-view"]), workflowController.getWorkflow )
router.patch( "/:code", permissionMiddleware(["workflow-update"]), workflowController.updateWorkflow )
router.patch( "/:code/status", permissionMiddleware(["workflow-update"]), workflowController.changeStatusWorkflow )

// Workflow Condition

router.post( "/:code/conditions", permissionMiddleware(["workflow-condition-add"]), workflowController.createWorkflowCondition )
router.get( "/:code/conditions", permissionMiddleware(["workflow-view"]), workflowController.listWorkflowCondition )
router.patch( "/:code/conditions/:wfc_code", permissionMiddleware(["workflow-condition-edit"]), workflowController.updateWorkflowCondition )
router.delete( "/:code/conditions/:wfc_code", permissionMiddleware(["workflow-condition-delete"]), workflowController.deleteWorkflowCondition )
router.get( "/:code/conditions/:wfc_code", workflowController.getWorkflowCondition )
router.put( "/:code/conditions/:wfc_code", workflowController.copyWorkflowCondition )

// Workflow Condition Param
router.post( "/:code/conditions/:wfc_code/params", permissionMiddleware(["workflow-condition-param-create"]), workflowController.createWorkflowConditionParam )
router.get( "/:code/conditions/:wfc_code/params", permissionMiddleware(["workflow-condition-param-create"]), workflowController.listWorkflowConditionParam )
router.get( "/:code/conditions/:wfc_code/params/:wfcp_code", workflowController.getWorkflowConditionParam )
router.patch( "/:code/conditions/:wfc_code/params/:wfcp_code", workflowController.updateWorkflowConditionParam )
router.delete( "/:code/conditions/:wfc_code/params/:wfcp_code", workflowController.deleteWorkflowConditionParam )

// Workflow Condition Step
router.post( "/:code/conditions/:wfc_code/steps", permissionMiddleware(["workflow-step-create"]), workflowStepController.createWorkflowConditionStep )
router.get( "/:code/conditions/:wfc_code/steps", permissionMiddleware(["workflow-diagram-view"]), workflowStepController.listWorkflowConditionStep )
router.patch( "/:code/conditions/:wfc_code/steps/:wf_step_code", permissionMiddleware(["workflow-step-update"]), workflowStepController.updateWorkflowConditionStep )
router.delete( "/:code/conditions/:wfc_code/steps/:wf_step_code", permissionMiddleware(["workflow-step-delete"]), workflowStepController.deleteWorkflowConditionStep )
router.put( "/:code/conditions/:wfc_code/steps/:wf_step_code", permissionMiddleware(["workflow-step-copy"]), workflowStepController.copyWorkflowConditionStep )
router.get( "/:code/conditions/:wfc_code/steps/:wf_step_code", workflowStepController.getWorkflowConditionStep )


// Workflow Diagram
router.get( "/:code/conditions/:wfc_code/diagram", permissionMiddleware(["workflow-diagram-view"]), workflowDiagramController.getWorkflowDiagram )
router.patch( "/:code/conditions/:wfc_code/diagram", permissionMiddleware(["workflow-diagram-update"]), workflowDiagramController.updateWorkflowDiagram )

module.exports = router