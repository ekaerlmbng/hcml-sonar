const { body } = require("express-validator");

const updateEmcrItemCatalogValidator = [

    /* =========================
       MAIN CATALOG
    ========================= */
    body("cat_inc")
        .isString().notEmpty()
        .withMessage("CAT INC is required"),

    body("cat_item_type")
        .isString().notEmpty()
        .withMessage("CAT item type is required"),

    body("cat_material_group")
        .isString().notEmpty()
        .withMessage("Material group is required"),

    body("cat_uom")
        .isString().notEmpty()
        .withMessage("UOM is required"),

    body("cat_old_material_number")
        .optional({ nullable: true })
        .isString(),

    body("cat_critical_consideration")
        .isString().notEmpty(),

    body("cat_safety_consideration")
        .isString().notEmpty(),

    body("cat_batch_management")
        .optional({ nullable: true })
        .isIn(["0", "1"])
        .withMessage("Batch management must be 0 or 1"),

    body("cat_industry_sector")
        .isString().notEmpty(),

    body("cat_material_type")
        .isString().notEmpty(),

    body("cat_equipment").optional()
        .isArray()
        .withMessage("Equipment must be a non-empty array"),

    body("cat_equipment.*")
        .isString().notEmpty(),

    body("cat_currency")
        .isString().notEmpty(),

    body("cat_estimated_price")
        .isString().notEmpty(),

    /* =========================
       MANUFACTURERS (OPTIONAL)
    ========================= */
    body("cat_manufacturers")
        .optional()
        .isArray(),

    body("cat_manufacturers.*.manufacture")
        .isString().notEmpty(),

    body("cat_manufacturers.*.manufacture_ref")
        .optional()
        .isString()
        .withMessage("Manufacture reference must be a string"),

    body("cat_manufacturers.*.manufacture_part_number")
        .optional()
        .isString()
        .withMessage("Manufacture Part Number must be a string"),

    body("cat_manufacturers.*.valid_form")
        .optional()
        .isString()
        .withMessage("Valid From must be a string"),

    body("cat_manufacturers.*.valid_to")
        .optional()
        .isString()
        .withMessage("Valid To must be a string"),

    body("cat_manufacturers.*.notes")
        .optional({ nullable: true })
        .isString(),

    /* =========================
       LOCATION (WAJIB)
    ========================= */
    body("cat_location")
        .isArray({ min: 1 })
        .withMessage("Location must be a non-empty array"),

    body("cat_location.*.plant")
        .isString().notEmpty(),

    body("cat_location.*.location")
        .isString().notEmpty(),

    /* =========================
       CHARACTERISTIC VALUE
    ========================= */
    body("cat_characteristic_value")
        .isArray({ min: 1 }),

    body("cat_characteristic_value.*.cin_code")
        .isString().notEmpty(),

    body("cat_characteristic_value.*.cinv_code")
        .optional({ nullable: true })
        .isString(),

    body("cat_characteristic_value.*.view")
        .isString().notEmpty(),

    body("cat_characteristic_value.*.abbreviation")
        .optional({ nullable: true })
        .isString(),

    body("cat_characteristic_value.*.is_multiple")
        .isString().notEmpty(),

    body("cat_characteristic_value.*.kimap")
        .optional({ nullable: true })
        .isString(),

    /* =========================
       PLANTS
    ========================= */
    body("cat_plants")
        .isArray({ min: 1 }),

    body("cat_plants.*.plant")
        .isString().notEmpty(),

    body("cat_plants.*.profit_center")
        .isString().notEmpty(),

    body("cat_plants.*.pur_group")
        .isString().notEmpty(),

    body("cat_plants.*.mrp_type")
        .isString().notEmpty(),

    body("cat_plants.*.reorder_point")
        .optional({ nullable: true })
        .isString(),

    body("cat_plants.*.max_stock")
        .optional({ nullable: true })
        .isString(),

    body("cat_plants.*.forecast_model")
        .isString().notEmpty(),

    body("cat_plants.*.hitorical_period")
        .isString().notEmpty(),

    body("cat_plants.*.lot_size")
        .optional({ nullable: true })
        .isString(),

    body("cat_plants.*.mrp_controller")
        .optional({ nullable: true })
        .isString(),

    body("cat_plants.*.planned_delivery")
        .optional({ nullable: true })
        .isString(),

    body("cat_plants.*.gr_time")
        .optional({ nullable: true })
        .isString(),


    /* =========================
       KEYWORDS (OPTIONAL)
    ========================= */
    body("cat_keywords")
        .optional()
        .isArray(),

    body("cat_keywords.*.keyword")
        .isString().notEmpty(),

    /* =========================
       VALUATIONS
    ========================= */
    body("cat_valuations")
        .optional({ nullable: true })
        .isArray({ min: 1 })
        .withMessage("cat_valuations must be an array with at least 1 element"),

    body("cat_valuations.*.valuation_area")
        .isString().notEmpty(),

    body("cat_valuations.*.valuation_class")
        .isString().notEmpty(),

    body("cat_valuations.*.valuation_type")
        .isString().notEmpty(),

    body("cat_valuations.*.valuation_category")
        .isString().notEmpty(),

    body("cat_valuations.*.moving_price")
        .isString().notEmpty(),

    body("cat_valuations.*.stock_class")
        .isString().notEmpty(),
];

module.exports = {
    updateEmcrItemCatalogValidator,
};