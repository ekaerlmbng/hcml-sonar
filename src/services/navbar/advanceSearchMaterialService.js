const { Op, ForeignKeyConstraintError, col, fn, where} = require("sequelize")
const pagination = require("../../utils/pagination")
const models = require("../../models");
const { sequelize } = require("../../config/database")

exports.list = async (req) => {
    const whereClause = {}
    const plantWhere = {};
    const manufactureWhere = {};
    const characteristicValueWhere = {};
    const locationWhere = {};
    const mcrWhere = {};
    const keywordWhere = {};

    if(req.body.material_number){
        whereClause.material_number = req.body.material_number
    }

    if(req.body.material_group){
        whereClause.material_group = req.body.material_group
    }

    if(req.body.po_vertical){
        whereClause.po_vertical = { [Op.iLike]: `%${req.body.po_vertical}%` }
    }

    if (req.body.plant) {
        plantWhere.plant = {
            [Op.iLike]: `%${req.body.plant}%`
        };
    }

    if (req.body.manufacture_ref) {
        manufactureWhere.manufacture_ref = req.body.manufacture_ref
    }

    if(req.body.uom){
        whereClause.uom = req.body.uom
    }

    if(req.body.long_description){
        const keywords = req.body.long_description.trim().split(/\s+/);

        whereClause[Op.and] = keywords.map(word => ({
            long_description: {
                [Op.iLike]: `%${word}%`
            }
        }));
    }

    if(req.body.location){
        locationWhere.plant_location = req.body.location
    }

    if(req.body.mcr_number){
        mcrWhere.mcr_number = req.body.mcr_number
    }

    if(req.body.material_type){
        whereClause.material_type = req.body.material_type
    }

    if(req.body.item_type){
        whereClause.item_type = req.body.item_type
    }

    if(req.body.short_description){
        const keywords = req.body.short_description.trim().split(/\s+/);

        whereClause[Op.and] = keywords.map(word => ({
            short_description: {
                [Op.iLike]: `%${word}%`
            }
        }));
    }

    if (req.body.manufacture_code) {
        manufactureWhere.manufacture_code = req.body.manufacture_code
    }

    if (req.body.equipment) {
        whereClause[Op.and] = [
            sequelize.query(
                `SELECT * FROM "EuMaterial" WHERE "equipment"::text ILIKE :equipment`,
                {
                    replacements: {
                        equipment: `%${req.body.equipment}%`
                    },
                    type: sequelize.QueryTypes.SELECT
                }
            )
        ];
    }

    if (req.body.keyword) {
        keywordWhere.keyword = req.body.keyword
    }

    const query = {
        where:whereClause,
        include: [
            {
                model: models.MaterialGroup,
                as: 'material_groups',
                required:false
            },
            {
                model: models.EuPlant,
                as: 'eu_plants',
                where: plantWhere,
                attributes: [],
                required:false
            },
            {
                model: models.EuManufacturers,
                as: 'eu_manufacturers',
                where: manufactureWhere,
                attributes: [],
                required: Object.keys(manufactureWhere).length > 0
            },
            {
                model: models.EuLocation,
                as: 'eu_locations',
                where: locationWhere,
                attributes: [],
                required:false
            },
            {
                model: models.Uom,
                as: 'uoms',
                required:false
            },
            {
                model: models.EuAttachment,
                as: 'eu_attachments',
                attributes: [],
                required:false
            },
            {
                model: models.EuMcr,
                as: 'eu_mcrs',
                where: mcrWhere,
                required: Object.keys(mcrWhere).length > 0
            },
            {
                model: models.MaterialType,
                as: 'material_types',
                required:false
            },
            {
                model: models.EuKeyword,
                as: 'eu_keywords',
                where: keywordWhere,
                attributes: [],
                required: Object.keys(keywordWhere).length > 0
            },
        ]
    }

    const cinvCodes = req.body.cinv_code || [];

    if (cinvCodes.length > 0) {
        query.where = {
            ...query.where,
            [Op.and]: cinvCodes.map(code =>
                sequelize.literal(`
                EXISTS (
                    SELECT 1
                    FROM eu_characteristic_values ecv
                    WHERE ecv.material_number = "EuMaterial".material_number
                    AND ecv.cinv_code = '${code}'
                )
            `)
            )
        };
    }
    return await pagination(models.EuMaterial, query, req);
};

exports.detail = async (req) => {
    try {
        return await models.EuMaterial.findOne(
            {
                where:{id:req.params.id},
            }
        );
    } catch (error) {
        throw error
    }
}