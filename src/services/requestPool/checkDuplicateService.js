const {sequelize} = require("../../config/database");
const models = require("../../models");
const {Sequelize, Op} = require("sequelize");
const pagination = require("../../utils/pagination");
const stringSimilarity = require('string-similarity');
const xlsx = require("xlsx");
const { QueryTypes } = require('sequelize');
const { detail } = require("./userFormService");

exports.checkDuplicate = async (req) => {
    if (req.params.type === "description") {
        return await descriptionCheckExtension(req)
    } else if (req.params.type === "part_number") {
        return await mpnCheck(req)
    } else if(req.params.type === "mcr"){
        return await checkMcr(req)
    }
}

async function descriptionCheck(req) {
    try {
        const paginated = await pagination(models.EuMaterial, {}, req);
        const pageRows = paginated.data;

        if (!pageRows.length) return paginated;

        const allRows = await models.EuMaterial.findAll({
            attributes: ['id', 'material_number', 'long_description'],
            where: {
                long_description: {[Op.ne]: null}
            },
            raw: true
        });

        for (let i = 0; i < pageRows.length; i++) {
            // ambil plain object dari row
            const row = pageRows[i].get ? pageRows[i].get({plain: true}) : {...pageRows[i]};

            const source = normalize(row.long_description);

            // inisialisasi duplicate info
            row.is_duplicate = false;
            row.duplicate_count = 0;
            row.duplicates = [];

            if (!source) continue;

            for (const target of allRows) {
                if (row.id === target.id) continue;

                const compare = normalize(target.long_description);
                if (!compare) continue;

                const score = stringSimilarity.compareTwoStrings(source, compare);

                if (score >= 0.5) {
                    row.duplicates.push({
                        id: target.id,
                        material_number: target.material_number,
                        long_description: target.long_description,
                        similarity: Number(score.toFixed(2))
                    });
                }
            }

            if (row.duplicates.length) {
                row.is_duplicate = true;
                row.duplicate_count = row.duplicates.length;
            }

            // overwrite row di paginated.data supaya field baru nempel
            pageRows[i] = row;
        }

        return paginated;
    } catch (error) {
        throw error
    }
}

async function descriptionCheckExtension(req) {
    const limit = Number(req.query.limit || 10);
    const page = Number(req.query.page || 1);
    const offset = (page - 1) * limit;
    const threshold = 0.3;

    const inputLongDesc = req.body?.long_desc || null;
    const materialNumber = req.body?.material_number || null;

    let query;
    let replacements = { limit, offset, threshold };

    if (inputLongDesc) {
        // ===============================
        // MODE 1: cek dari body long_desc
        // ===============================
        query = `
            SELECT
                a.*,

                mt.description AS material_type_description,
                mg.description AS material_group_description,
                u.description  AS uom_description,

                ROUND(similarity(:inputLongDesc, a.long_description)::numeric, 2) AS similarity

            FROM eu_materials a
            LEFT JOIN material_types mt ON a.material_type = mt.code
            LEFT JOIN material_groups mg ON a.material_group = mg.code
            LEFT JOIN uoms u ON a.uom = u.code

            WHERE a.long_description IS NOT NULL
              AND similarity(:inputLongDesc, a.long_description) >= :threshold

            ORDER BY similarity DESC
            LIMIT :limit OFFSET :offset
        `;

        replacements.inputLongDesc = inputLongDesc;
    } else {
        // =================================
        // MODE 2: cek duplicate keseluruhan
        // =================================
        query = `SELECT
                     a.*,

                     -- description untuk MATERIAL UTAMA
                     mt.description AS material_type_description,
                     mg.description AS material_group_description,
                     u.description  AS uom_description,

                     CASE WHEN COUNT(b.id) > 0 THEN true ELSE false END AS is_duplicate,
                     COUNT(b.id) AS duplicate_count,

                     COALESCE(
                             json_agg(
                                     json_build_object(
                                             'id', b.id,
                                             'material_number', b.material_number,
                                             'long_description', b.long_description,
                                             'similarity', ROUND(similarity(a.long_description, b.long_description)::numeric, 2),
                                             'material_type', mtb.description,
                                             'material_group', mgb.description,
                                             'uom', ub.description
                                     )
                             ) FILTER (WHERE b.id IS NOT NULL),
                             '[]'
                     ) AS duplicates

                 FROM eu_materials a

                          LEFT JOIN eu_materials b
                                    ON a.id <> b.id
                                        AND a.long_description IS NOT NULL
                                        AND b.long_description IS NOT NULL
                                        AND similarity(a.long_description, b.long_description) >= :threshold

                          LEFT JOIN material_types mt ON a.material_type = mt.code
                          LEFT JOIN material_groups mg ON a.material_group = mg.code
                          LEFT JOIN uoms u ON a.uom = u.code

                          LEFT JOIN material_types mtb ON b.material_type = mtb.code
                          LEFT JOIN material_groups mgb ON b.material_group = mgb.code
                          LEFT JOIN uoms ub ON b.uom = ub.code
                 ${materialNumber ? `WHERE a.material_number = :materialNumber` : ''}

                 GROUP BY
                     a.id,
                     a.material_number,
                     a.material_type,
                     a.material_group,
                     a.purchasing_group,
                     a.uom,
                     a.uom_sap,
                     a.short_description,
                     a.long_description,
                     a.source_type,
                     a.condition,
                     a.category,
                     a.purchase_order,
                     a.vendor,
                     a.manufacture,
                     a.part_number,
                     a.delivery_order,
                     a.cargo_manifest,
                     a.date,
                     a.created_by,
                     a.updated_by,
                     a.created_at,
                     a.updated_at,
                     mt.description,
                     mg.description,
                     u.description

                 ORDER BY a.id
                     LIMIT :limit OFFSET :offset;
        `;
    }

    if (!inputLongDesc && materialNumber) {
        replacements.materialNumber = materialNumber;
    }

    const data = await models.sequelize.query(query, {
        replacements,
        type: QueryTypes.SELECT
    });

    let whereClause = `a.long_description IS NOT NULL`;
    replacements = { threshold };

    if (inputLongDesc) {
        whereClause += ` AND similarity(:inputLongDesc, a.long_description) >= :threshold`;
        replacements.inputLongDesc = inputLongDesc;
    }

    if (materialNumber) {
        whereClause += ` AND a.material_number = :materialNumber`;
        replacements.materialNumber = materialNumber;
    }

    const countQuery = `
        SELECT COUNT(*) AS total
        FROM eu_materials a
        WHERE ${whereClause}
    `;

    const totalResult = await models.sequelize.query(countQuery, {
        replacements,
        type: QueryTypes.SELECT
    });

    const total_items = Number(totalResult[0].total);

    return {
        total_items,
        total_pages: Math.ceil(total_items / limit),
        current_pages: page,
        per_pages: limit,
        data
    };
}

async function mpnCheck(req) {
    try {
        if (req.body?.spn) {

            const cleanSpn = req.body.spn.replace(/[^a-zA-Z0-9]/g, '');

            const query = {
                where: {
                    manufacture_code: { [Op.ne]: null },
                    spn: cleanSpn
                },
                order: [['created_at', 'DESC']]
            };

            const paginated = await pagination(
                models.EuManufacturers,
                query,
                req
            );

            return paginated;
        }

        // =============================
        // 1. Ambil kombinasi duplicate
        // =============================
        const duplicateKeys = await models.EuManufacturers.findAll({
            attributes: [
                'manufacture_code',
                'spn',
                [Sequelize.fn('COUNT', Sequelize.col('id')), 'total']
            ],
            where: {
                manufacture_code: { [Op.ne]: null },
                spn: { [Op.ne]: null}
            },
            group: ['manufacture_code', 'spn'],
            having: Sequelize.literal('COUNT(id) > 1'),
            raw: true
        });

        if (!duplicateKeys.length) {
            return { data: [], meta: {} };
        }

        const filters = duplicateKeys.map(d => ({
            manufacture_code: d.manufacture_code,
            spn: d.spn
        }));

        // 2. Pagination material + master data (SAMA seperti request kamu)
        const paginated = await pagination(models.EuMaterial, {
            subQuery: false,
            attributes: {
                include: [
                    [Sequelize.col('uoms.description'), 'uom_description'],
                    [Sequelize.col('material_types.description'), 'material_type_description'],
                    [Sequelize.col('material_groups.description'), 'material_group_description'],
                ]
            },
            include: [
                {
                    model: models.EuManufacturers,
                    as: 'eu_manufacturers',
                    where: { [Op.or]: filters },
                    required: true
                },
                {
                    model: models.Uom,
                    as: 'uoms',
                    attributes: [],
                    required: false
                },
                {
                    model: models.MaterialType,
                    as: 'material_types',
                    attributes: [],
                    required: false
                },
                {
                    model: models.MaterialGroup,
                    as: 'material_groups',
                    attributes: [],
                    required: false
                }
            ]
        }, req);

        const pageRows = paginated.data;
        if (!pageRows.length) return paginated;

        // 3. Ambil semua manufacturer yang duplicate (untuk pembanding)
        const allManufacturers = await models.EuManufacturers.findAll({
            where: { [Op.or]: filters },
            attributes: [
                'id',
                'material_number',
                'manufacture_code',
                'spn',
                [Sequelize.col('eu_materials.material_number'), 'material_number'],
                [Sequelize.col('eu_materials->uoms.description'), 'uom_description'],
                [Sequelize.col('eu_materials->material_types.description'), 'material_type_description'],
                [Sequelize.col('eu_materials->material_groups.description'), 'material_group_description'],
            ],
            include: [
                {
                    model: models.EuMaterial,
                    as: 'eu_materials',
                    attributes: [],
                    required: true,
                    include: [
                        { model: models.Uom, as: 'uoms', attributes: [] },
                        { model: models.MaterialType, as: 'material_types', attributes: [] },
                        { model: models.MaterialGroup, as: 'material_groups', attributes: [] },
                    ]
                }
            ],
            raw: true
        });

        // 4. Inject duplicate info (POLA SAMA dengan descriptionCheck)
        for (let i = 0; i < pageRows.length; i++) {
            const row = pageRows[i].get
                ? pageRows[i].get({ plain: true })
                : { ...pageRows[i] };

            row.is_duplicate = false;
            row.duplicate_count = 0;
            row.duplicates = [];

            const manufacturers = row.eu_manufacturers || [];

            for (const m of manufacturers) {
                const matches = allManufacturers.filter(am =>
                    am.manufacture_code === m.manufacture_code &&
                    am.spn === m.spn &&
                    am.material_number !== row.material_number
                );

                for (const match of matches) {
                    row.duplicates.push({
                        material_number: match.material_number,
                        manufacture_code: match.manufacture_code,
                        spn: match.spn,
                        uom_description: match.uom_description,
                        material_type_description: match.material_type_description,
                        material_group_description: match.material_group_description,
                    });
                }
            }

            if (row.duplicates.length) {
                row.is_duplicate = true;
                row.duplicate_count = row.duplicates.length;
            }

            // overwrite row supaya field baru nempel
            pageRows[i] = row;
        }

        return paginated;

    } catch (error) {
        throw error
    }
}

async function checkMcr(req) {
    req.params.id = req.body.mcr_item_id

    const emcrItemInstance = await detail(req)
    const emcrItem = emcrItemInstance.get({ plain: true }) // 🔥 penting

    req.body.long_desc = emcrItem.cat_po_horizontal

    emcrItem.duplicatesLongDesc = await descriptionCheckExtension(req)
    req.body.long_desc = emcrItem.cat_po_horizontal

    if(emcrItem.cat_manufacturers){
        for (let i = 0; i < emcrItem.cat_manufacturers.length; i++) {

            const manufacturer = emcrItem.cat_manufacturers[i];

            // skip kalau spn kosong
            if (!manufacturer.spn) {
                manufacturer.duplicatesMpn = [];
                continue;
            }

            // set spn ke body untuk dipakai mpnCheck
            req.body.spn = manufacturer.spn;

            const result = await mpnCheck(req);

            manufacturer.duplicatesMpn = result?.data || [];
        }
    }

    return emcrItem
}

exports.exportDuplicateLongDesc = async (req) => {
    const threshold = 0.5;

    const query = `
        SELECT
            a.id,
            a.material_number,
            mt.description AS material_type_description,
            mg.description AS material_group_description,
            u.description  AS uom_description,

            COALESCE(
                    json_agg(
                            json_build_object(
                                    'material_number', b.material_number,
                                    'similarity', ROUND(similarity(a.long_description, b.long_description)::numeric, 2)
                            )
                    ) FILTER (WHERE b.id IS NOT NULL),
                    '[]'
            ) AS duplicates

        FROM eu_materials a

                 LEFT JOIN eu_materials b
                           ON a.id <> b.id
                               AND a.long_description IS NOT NULL
                               AND b.long_description IS NOT NULL
                               AND similarity(a.long_description, b.long_description) >= :threshold

                 LEFT JOIN material_types mt ON a.material_type = mt.code
                 LEFT JOIN material_groups mg ON a.material_group = mg.code
                 LEFT JOIN uoms u ON a.uom = u.code

        GROUP BY
            a.id,
            a.material_number,
            mt.description,
            mg.description,
            u.description

        HAVING COUNT(b.id) > 0
        ORDER BY a.id
    `;

    const data = await models.sequelize.query(query, {
        replacements: { threshold },
        type: QueryTypes.SELECT
    });

    const rows = [];

    for (const item of data) {
        const duplicates = item.duplicates || [];

        for (const dup of duplicates) {
            rows.push({
                material_id: item.id,
                material_number: item.material_number,
                material_type: item.material_type_description,
                material_group: item.material_group_description,
                uom: item.uom_description,
                duplicate_material_number: dup.material_number,
                similarity: dup.similarity
            });
        }
    }

    const worksheet = xlsx.utils.json_to_sheet(rows);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, "Duplicate Materials");

    return xlsx.write(workbook, {
        type: "buffer",
        bookType: "xlsx"
    });
};

function normalize(text) {
    return text
        .toLowerCase()
        .replace(/[^\w\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

