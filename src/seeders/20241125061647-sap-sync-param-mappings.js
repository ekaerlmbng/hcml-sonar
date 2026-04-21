'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.bulkInsert(
            "sap_sync_param_mappings",
            [
                // Get Equipment
                {
                    sap_sync_param: "ZA01_GET_EQUI_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "equipment",
                    sap_column: "EQUNR_EXT",
                },
                {
                    sap_sync_param: "ZA01_GET_EQUI_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "equipment_name",
                    sap_column: "EQKTX",
                },
                {
                    sap_sync_param: "ZA01_GET_EQUI_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "func_loc",
                    sap_column: "TPLNR_EXT",
                },
                // Get Function Location
                {
                    sap_sync_param: "ZA01_GET_FUNCLOC_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "func_loc",
                    sap_column: "TPLNR_EXT",
                },
                {
                    sap_sync_param: "ZA01_GET_FUNCLOC_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "func_loc_description",
                    sap_column: "PLTXT",
                },
                {
                    sap_sync_param: "ZA01_GET_FUNCLOC_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "plngrp_plant",
                    sap_column: "INGRP",
                },
                {
                    sap_sync_param: "ZA01_GET_FUNCLOC_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "objid_work_center",
                    sap_column: "LGWID",
                },
                // Get Planner Group
                {
                    sap_sync_param: "ZA01_GET_PLANNERGROUP_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "plngrp_plant",
                    sap_column: "IWERK+INGRP",
                },
                {
                    sap_sync_param: "ZA01_GET_PLANNERGROUP_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "planner_group",
                    sap_column: "INGRP",
                },
                {
                    sap_sync_param: "ZA01_GET_PLANNERGROUP_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "plant_code",
                    sap_column: "IWERK",
                },
                {
                    sap_sync_param: "ZA01_GET_PLANNERGROUP_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "planner_group_name",
                    sap_column: "INNAM",
                },
                //     Get Work Center
                {
                    sap_sync_param: "ZA01_GET_WORKCENTER_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "object_id",
                    sap_column: "OBJID",
                },
                {
                    sap_sync_param: "ZA01_GET_WORKCENTER_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "main_work_center",
                    sap_column: "ARBPL",
                },
                {
                    sap_sync_param: "ZA01_GET_WORKCENTER_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "main_work_center_desc",
                    sap_column: "KTEXT",
                },
                //     Get Cost Center
                {
                    sap_sync_param: "ZA01_GET_COSTCENTER_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "cost_center",
                    sap_column: "KOSTL_EXT",
                },
                {
                    sap_sync_param: "ZA01_GET_COSTCENTER_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "cost_center_desc",
                    sap_column: "KTEXT",
                },
                //     Get Priority Type List
                {
                    sap_sync_param: "ZA01_GET_PRIORITYTYPE_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "priority_type",
                    sap_column: "ARTPR",
                },
                {
                    sap_sync_param: "ZA01_GET_PRIORITYTYPE_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "priority_type_description",
                    sap_column: "ARTPRX",
                },
                //     Get Order Type List
                {
                    sap_sync_param: "ZA01_GET_ORDERTYPE_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "order_type",
                    sap_column: "AUART",
                },
                {
                    sap_sync_param: "ZA01_GET_ORDERTYPE_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "order_type_description",
                    sap_column: "TXT",
                },
                {
                    sap_sync_param: "ZA01_GET_ORDERTYPE_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "priority_type",
                    sap_column: "ARTPR",
                },
                //     Get Priority List
                {
                    sap_sync_param: "ZA01_GET_PRIORITIES_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "priority_type_priority",
                    sap_column: "ARTPR+PRIOK",
                },
                {
                    sap_sync_param: "ZA01_GET_PRIORITIES_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "priority_type",
                    sap_column: "ARTPR",
                },
                {
                    sap_sync_param: "ZA01_GET_PRIORITIES_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "priority",
                    sap_column: "PRIOK",
                },
                //     Get Activity Type
                {
                    sap_sync_param: "ZA01_GET_ACTIVITYTYPE_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "activity_type",
                    sap_column: "ILART",
                },
                {
                    sap_sync_param: "ZA01_GET_ACTIVITYTYPE_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "activity_type_description",
                    sap_column: "ILATX",
                },
                //     Get Order Type Activity Type
                {
                    sap_sync_param: "ZA01_GET_ORDACTTYPE_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "order_type_activity_type",
                    sap_column: "AUART+ILART",
                },
                {
                    sap_sync_param: "ZA01_GET_ORDACTTYPE_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "order_type",
                    sap_column: "AUART",
                },
                {
                    sap_sync_param: "ZA01_GET_ORDACTTYPE_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "activity_type",
                    sap_column: "ILART",
                },
                //     Get UOM
                {
                    sap_sync_param: "ZA01_GET_UOM_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "code",
                    sap_column: "MSEHI_EXT",
                },
                {
                    sap_sync_param: "ZA01_GET_UOM_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "description",
                    sap_column: "MSEHL",
                },
                //     Get Plant
                {
                    sap_sync_param: "ZA01_GET_PLANT_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "plant",
                    sap_column: "WERKS",
                },
                {
                    sap_sync_param: "ZA01_GET_PLANT_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "plant_description",
                    sap_column: "NAME1",
                },
                //     Get Plant Location
                {
                    sap_sync_param: "ZA01_GET_SLOC_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "plant_location",
                    sap_column: "WERKS+LGORT",
                },
                {
                    sap_sync_param: "ZA01_GET_SLOC_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "plant",
                    sap_column: "WERKS",
                },
                {
                    sap_sync_param: "ZA01_GET_SLOC_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "location",
                    sap_column: "LGORT",
                },
                {
                    sap_sync_param: "ZA01_GET_SLOC_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "location_description",
                    sap_column: "LGOBE",
                },
                //     Get MRP Type
                {
                    sap_sync_param: "ZA01_GET_MRPTYPE_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "mrp_type",
                    sap_column: "DISMM",
                },
                {
                    sap_sync_param: "ZA01_GET_MRPTYPE_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "mrp_type_description",
                    sap_column: "DIBEZ",
                },
                // GL Account
                {
                    sap_sync_param: "ZA01_GET_GLACCOUNT_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "gl_account_number",
                    sap_column: "SAKNR",
                },
                {
                    sap_sync_param: "ZA01_GET_GLACCOUNT_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "gl_account_description",
                    sap_column: "TXT50",
                },
                // WBS Element
                {
                    sap_sync_param: "ZA01_GET_WBS_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "wbs_element",
                    sap_column: "PSPNR",
                },
                {
                    sap_sync_param: "ZA01_GET_WBS_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "wbs_element_pos",
                    sap_column: "POSID",
                },
                {
                    sap_sync_param: "ZA01_GET_WBS_LIST_OUTPUT_1",
                    data_type: "table",
                    source_column: "wbs_element_desc",
                    sap_column: "POST1",
                },
                //   Eu Material
                {
                    sap_sync_param: "ZA01_BAPI_MATERIAL_GET_ALL_OUTPUT_1",
                    data_type: "table",
                    source_column: "material_number",
                    sap_column: "MATNR_EXT",
                },
                {
                    sap_sync_param: "ZA01_BAPI_MATERIAL_GET_ALL_OUTPUT_1",
                    data_type: "table",
                    source_column: "short_description",
                    sap_column: "MAKTX",
                },
                {
                    sap_sync_param: "ZA01_BAPI_MATERIAL_GET_ALL_OUTPUT_1",
                    data_type: "table",
                    source_column: "uom",
                    sap_column: "MEINS_EXT",
                },
                {
                    sap_sync_param: "ZA01_BAPI_MATERIAL_GET_ALL_OUTPUT_1",
                    data_type: "table",
                    source_column: "uom_sap",
                    sap_column: "MEINS",
                },
                {
                    sap_sync_param: "ZA01_BAPI_MATERIAL_GET_ALL_OUTPUT_1",
                    data_type: "hardcode",
                    source_column: "source_type",
                    sap_column: "sap",
                },
                {
                    sap_sync_param: "ZA01_BAPI_MATERIAL_GET_ALL_OUTPUT_1",
                    data_type: "hardcode",
                    source_column: "condition",
                    sap_column: "new",
                },
                //   Eu Plant
                {
                    sap_sync_param: "ZA01_BAPI_MATERIAL_GET_ALL_OUTPUT_2",
                    data_type: "table",
                    source_column: "eu_plant_code",
                    sap_column: "MATNR+WERKS",
                },
                {
                    sap_sync_param: "ZA01_BAPI_MATERIAL_GET_ALL_OUTPUT_2",
                    data_type: "table",
                    source_column: "material_number",
                    sap_column: "MATNR_EXT",
                },
                {
                    sap_sync_param: "ZA01_BAPI_MATERIAL_GET_ALL_OUTPUT_2",
                    data_type: "table",
                    source_column: "plant",
                    sap_column: "WERKS",
                },
                {
                    sap_sync_param: "ZA01_BAPI_MATERIAL_GET_ALL_OUTPUT_2",
                    data_type: "table",
                    source_column: "mrp_type",
                    sap_column: "DISMM",
                },
                {
                    sap_sync_param: "ZA01_BAPI_MATERIAL_GET_ALL_OUTPUT_2",
                    data_type: "table",
                    source_column: "safety_stock",
                    sap_column: "MINBE",
                },
                //   Eu Material Long Text

                {
                    sap_sync_param: "ZA01_BAPI_MATERIAL_GET_ALL_OUTPUT_3",
                    data_type: "table",
                    source_column: "material_number",
                    sap_column: "MATNR_EXT",
                },
                {
                    sap_sync_param: "ZA01_BAPI_MATERIAL_GET_ALL_OUTPUT_3",
                    data_type: "table",
                    source_column: "long_description",
                    sap_column: "TEXT_LINE",
                },
                // Eu Location (Storage Bin)
                {
                    sap_sync_param: "ZA01_BAPI_MATERIAL_GET_ALL_OUTPUT_4",
                    data_type: "table",
                    source_column: "storage_bin",
                    sap_column: "LGPBE",
                },
                //   Eu Location (STOCK)
                {
                    sap_sync_param: "ZA01_GET_MATERIAL_STOCK_OUTPUT_1",
                    data_type: "table",
                    source_column: "eu_location_code",
                    sap_column: "MATNR_EXT+WERKS+LGORT",
                },
                {
                    sap_sync_param: "ZA01_GET_MATERIAL_STOCK_OUTPUT_1",
                    data_type: "table",
                    source_column: "material_number",
                    sap_column: "MATNR_EXT",
                },
                {
                    sap_sync_param: "ZA01_GET_MATERIAL_STOCK_OUTPUT_1",
                    data_type: "table",
                    source_column: "plant_location",
                    sap_column: "WERKS+LGORT",
                },
                {
                    sap_sync_param: "ZA01_GET_MATERIAL_STOCK_OUTPUT_1",
                    data_type: "table",
                    source_column: "soh_sap",
                    sap_column: "STOCK",
                },
                //   Get Order
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_1",
                    data_type: "table",
                    source_column: "order_code",
                    sap_column: "ORDERID_EXT",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_1",
                    data_type: "table",
                    source_column: "order_number",
                    sap_column: "ORDERID_EXT",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_1",
                    data_type: "table",
                    source_column: "order_type",
                    sap_column: "ORDER_TYPE",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_1",
                    data_type: "table",
                    source_column: "priority",
                    sap_column: "PRIORITY",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_1",
                    data_type: "table",
                    source_column: "func_loc",
                    sap_column: "FUNCT_LOC",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_1",
                    data_type: "table",
                    source_column: "equipment",
                    sap_column: "EQUIPMENT_EXT",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_1",
                    data_type: "table",
                    source_column: "description",
                    sap_column: "SHORT_TEXT",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_1",
                    data_type: "table",
                    source_column: "plngrp_plant",
                    sap_column: "PLANGROUP",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_1",
                    data_type: "table",
                    source_column: "main_work_center",
                    sap_column: "MN_WK_CTR",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_1",
                    data_type: "table",
                    source_column: "pm_activity_type",
                    sap_column: "PMACTTYPE",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_1",
                    data_type: "table",
                    source_column: "basic_start_date",
                    sap_column: "START_DATE",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_1",
                    data_type: "table",
                    source_column: "basic_finish_date",
                    sap_column: "FINISH_DATE",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_1",
                    data_type: "hardcode",
                    source_column: "status",
                    sap_column: "approved",
                },
                //     Order Operation
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_2",
                    data_type: "table",
                    source_column: "order_operation",
                    sap_column: "ORDERID_EXT+ACTIVITY",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_2",
                    data_type: "table",
                    source_column: "order_code",
                    sap_column: "ORDERID_EXT",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_2",
                    data_type: "table",
                    source_column: "activity_number",
                    sap_column: "ACTIVITY",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_2",
                    data_type: "table",
                    source_column: "work_center",
                    sap_column: "WORK_CNTR",
                },
                //     Order Component
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_3",
                    data_type: "table",
                    source_column: "order_component_code",
                    sap_column: "ORDERID_EXT+RES_ITEM",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_3",
                    data_type: "table",
                    source_column: "order_code",
                    sap_column: "ORDERID_EXT",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_3",
                    data_type: "table",
                    source_column: "reservation_number",
                    sap_column: "RESERV_NO",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_3",
                    data_type: "table",
                    source_column: "reservation_item",
                    sap_column: "RES_ITEM",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_3",
                    data_type: "table",
                    source_column: "activity_number",
                    sap_column: "ACTIVITY",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_3",
                    data_type: "table",
                    source_column: "material_number",
                    sap_column: "MATERIAL",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_3",
                    data_type: "table",
                    source_column: "quantity",
                    sap_column: "REQUIREMENT_QUANTITY",
                },
                //     Order Settlement Rules
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_4",
                    data_type: "table",
                    source_column: "settlement_rule",
                    sap_column: "ORDERID_EXT+OBJECT_NO+DIST_RULE_GROUP+DIST_RULE_SEQ_NUMBER",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_4",
                    data_type: "table",
                    source_column: "order_code",
                    sap_column: "ORDERID_EXT",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_4",
                    data_type: "table",
                    source_column: "object_number",
                    sap_column: "OBJECT_NO",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_4",
                    data_type: "table",
                    source_column: "distribution_rule_group",
                    sap_column: "DIST_RULE_GROUP",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_4",
                    data_type: "table",
                    source_column: "distribution_sequence",
                    sap_column: "DIST_RULE_SEQ_NUMBER",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_4",
                    data_type: "table",
                    source_column: "settlement_type",
                    sap_column: "SETTL_TYPE",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_4",
                    data_type: "table",
                    source_column: "percentage",
                    sap_column: "PERCENTAGE",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_4",
                    data_type: "table",
                    source_column: "category",
                    sap_column: "KONTY",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_4",
                    data_type: "table",
                    source_column: "settlement_receiver",
                    sap_column: "GL_ACCOUNT",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_4",
                    data_type: "table",
                    source_column: "settlement_receiver",
                    sap_column: "WBS_ELEMENT",
                },
                {
                    sap_sync_param: "ZA01_ALM_ORDER_GET_DETAIL_OUTPUT_4",
                    data_type: "table",
                    source_column: "settlement_receiver",
                    sap_column: "COSTCENTER",
                },
                // Get Purchase Order
                {
                    sap_sync_param: "ZA01_PO_GETDETAIL_OUTPUT_1",
                    data_type: "table",
                    source_column: "po_number",
                    sap_column: "PO_NUMBER",
                },
                {
                    sap_sync_param: "ZA01_PO_GETDETAIL_OUTPUT_1",
                    data_type: "table",
                    source_column: "vendor_number",
                    sap_column: "VENDOR",
                },
                {
                    sap_sync_param: "ZA01_PO_GETDETAIL_OUTPUT_1",
                    data_type: "table",
                    source_column: "po_date",
                    sap_column: "DOC_DATE",
                },
                {
                    sap_sync_param: "ZA01_PO_GETDETAIL_OUTPUT_1",
                    data_type: "table",
                    source_column: "incoterms",
                    sap_column: "INCOTERMS2",
                },
                // Get Purchase Order Item
                {
                    sap_sync_param: "ZA01_PO_GETDETAIL_OUTPUT_2",
                    data_type: "table",
                    source_column: "po_number",
                    sap_column: "PO_NUMBER",
                },
                {
                    sap_sync_param: "ZA01_PO_GETDETAIL_OUTPUT_2",
                    data_type: "table",
                    source_column: "item_number",
                    sap_column: "PO_ITEM",
                },
                {
                    sap_sync_param: "ZA01_PO_GETDETAIL_OUTPUT_2",
                    data_type: "table",
                    source_column: "material_number",
                    sap_column: "MATERIAL",
                },
                {
                    sap_sync_param: "ZA01_PO_GETDETAIL_OUTPUT_2",
                    data_type: "table",
                    source_column: "short_text",
                    sap_column: "SHORT_TEXT",
                },
                {
                    sap_sync_param: "ZA01_PO_GETDETAIL_OUTPUT_2",
                    data_type: "table",
                    source_column: "outline_agreement",
                    sap_column: "AGREEMENT",
                },
                {
                    sap_sync_param: "ZA01_PO_GETDETAIL_OUTPUT_2",
                    data_type: "table",
                    source_column: "order_quantity",
                    sap_column: "QUANTITY",
                },
                {
                    sap_sync_param: "ZA01_PO_GETDETAIL_OUTPUT_2",
                    data_type: "table",
                    source_column: "order_unit",
                    sap_column: "UNIT",
                },
                {
                    sap_sync_param: "ZA01_PO_GETDETAIL_OUTPUT_2",
                    data_type: "table",
                    source_column: "storage_location",
                    sap_column: "STORE_LOC",
                },
                {
                    sap_sync_param: "ZA01_PO_GETDETAIL_OUTPUT_2",
                    data_type: "table",
                    source_column: "net_order_value",
                    sap_column: "NET_VALUE",
                },
                {
                    sap_sync_param: "ZA01_PO_GETDETAIL_OUTPUT_2",
                    data_type: "table",
                    source_column: "pr_number",
                    sap_column: "PREQ_NO",
                },
                {
                    sap_sync_param: "ZA01_PO_GETDETAIL_OUTPUT_2",
                    data_type: "table",
                    source_column: "still_to_be_delivered_qty",
                    sap_column: "MENGE",
                },
                {
                    sap_sync_param: "ZA01_PO_GETDETAIL_OUTPUT_2",
                    data_type: "table",
                    source_column: "still_to_be_delivered_price",
                    sap_column: "DMBTR",
                },
            ],
            {}
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete("sap_sync_param_mappings", null, {})
    }
};
