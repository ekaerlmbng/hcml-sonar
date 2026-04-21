const { Op, fn, col, Sequelize } = require("sequelize");
const models = require("../../models");
const pagination = require("../../utils/pagination");
const ExcelJS = require("exceljs");
const path = require("path");
const fs = require("fs");

exports.list = async (req) => {
    const { mcr_code, mcr_number, subject, request_type, departement, status } = req.query;

    const whereClause = {
        status: { [Op.ne]: 'draft' },
        [Op.and]: [],
    };

    if (mcr_code) {
        whereClause[Op.and].push({
            mcr_code: { [Op.iLike]: `%${mcr_code}%` },
        });
    }

    if (mcr_number) {
        whereClause[Op.and].push({
            mcr_number: { [Op.iLike]: `%${mcr_number}%` },
        });
    }

    if (status) {
        whereClause[Op.and].push({
            status: { [Op.iLike]: `%${status}%` },
        });
    }

    if (subject) {
        whereClause[Op.and].push({
            subject: { [Op.iLike]: `%${subject}%` },
        });
    }

    if (request_type) {
        whereClause[Op.and].push({
            request_type: { [Op.iLike]: `%${request_type}%` },
        });
    }

    if (departement) {
        whereClause[Op.and].push({
            departement: { [Op.in]: departement },
        });
    }

    if (whereClause[Op.and].length === 0) {
        delete whereClause[Op.and];
    }

    return pagination(
        models.Emcr,
        {
            where: whereClause,
            order: [["created_at", "DESC"]],
            include: [
                {
                    as: "created_by_detail",
                    model: models.User,
                    attributes: ['user_code', 'name']
                },
            ]
        },
        req
    );
};

exports.detail = async (req) => {
    const where = {}
    if (req.params.id) {
        where.id = req.params.id;
    } else if (req.params.code) {
        where.mcr_code = req.params.code;
    }
    where.status = { [Op.ne]: 'draft' }
    const result = await models.Emcr.findOne({
        where: where,
        include: [
            {
                model: models.EmcrItem,
                as: "emcr_items",
                separate: true,
                order: [["id", "ASC"]],
                include: [
                    {
                        model: models.EmcrItemNote,
                        as: "notes_list",
                        separate: true,
                        order: [["id", "ASC"]],
                        include: [
                            {
                                model: models.User,
                                as: "users",
                                attributes: ["name", "email"]
                            }
                        ]
                    },
                ]
            },
            {
                as: "request_for_detail",
                model: models.User,
                attributes: ['user_code', 'name']
            },
            {
                as: "created_by_detail",
                model: models.User,
                attributes: ['user_code', 'name']
            },
        ]
    });

    if (!result) {
        const err = new Error("Request List not found");
        err.statusCode = 404;
        throw err;
    }

    return result;
}

exports.countByStatus = async () => {
    const statuses = [
        'draft',
        'requestor',
        'cataloguer',
        'head',
        'vp',
        'sap',
        'rejected'
    ];

    // Query grouping dari DB
    const rawResult = await models.Emcr.findAll({
        attributes: [
            'status',
            [fn('COUNT', col('id')), 'total']
        ],
        group: ['status'],
        raw: true
    });

    // Default semua 0
    const finalResult = {};
    statuses.forEach(status => {
        finalResult[status] = 0;
    });

    // Replace dengan hasil DB
    rawResult.forEach(item => {
        if (finalResult.hasOwnProperty(item.status)) {
            finalResult[item.status] = parseInt(item.total);
        }
    });

    return finalResult;
};

exports.listDepartement = async () => {
    return (await models.Emcr.findAll({
        attributes: ['departement'],
        group: ['departement'],
        raw: true
    })).map(r => ({
        code: r.departement,
        value: r.departement
    }));
};

exports.exportExcel = async (req) => {
    const { mcr_number, department, status, date } = req.body;

    const whereClause = {};

    if (mcr_number) whereClause.mcr_number = { [Op.in]: mcr_number };
    if (department) whereClause.departement = { [Op.in]: department };
    if (status) whereClause.status = status;

    if (date) {
        whereClause.created_at = {
            [Op.between]: [date.start, date.end]
        };
    }

    const data = await models.Emcr.findAll({
        where: whereClause,
        order: [["created_at", "DESC"]],
        include: [
            {
                as: "request_for_detail",
                model: models.User,
                attributes: ['user_code', 'name']
            },
            {
                as: "created_by_detail",
                model: models.User,
                attributes: ['user_code', 'name']
            },
            {
                model: models.EmcrItem,
                as: "emcr_items",
                separate: true,
                order: [["id", "ASC"]],
            }
        ]
    });

    const workbook = new ExcelJS.Workbook();

    /* ================= EMCR ================= */

    const emcrSheet = workbook.addWorksheet("EMCR");

    emcrSheet.columns = [
        { header: "No", key: "no", width: 6 },
        { header: "MCR No", key: "mcr_number", width: 20 },
        { header: "Status", key: "status", width: 15 },
        { header: "Jumlah Item", key: "total_item", width: 15 },
        { header: "Item Type", key: "item_type", width: 18 },
        { header: "Request Type", key: "request_type", width: 18 },
        { header: "Requested By", key: "request_for", width: 30 },
        { header: "Department", key: "department", width: 20 },
        { header: "Material Type", key: "material_type", width: 20 },
        { header: "Date", key: "created_at", width: 20 },
        { header: "Request Objective", key: "subject", width: 35 }
    ];

    /* ===== HEADER STYLE ===== */

    emcrSheet.getRow(1).eachCell((cell) => {
        cell.font = { bold: true };

        cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFD9D9D9" } // abu-abu
        };

        cell.alignment = { vertical: "middle", horizontal: "center" };

        cell.border = {
            top: { style: "thin" },
            left: { style: "thin" },
            bottom: { style: "thin" },
            right: { style: "thin" }
        };
    });

    /* ===== INSERT DATA ===== */

    data.forEach((e, index) => {
        emcrSheet.addRow({
            no: index + 1,
            mcr_number: e.mcr_number,
            status: e.status,
            total_item: e.emcr_items?.length || 0,
            item_type: e.item_type || "-", // sesuaikan kalau field beda
            request_type: e.request_type,
            request_for: e.request_for_detail?.name,
            department: e.departement,
            material_type: e.material_type || "-", // sesuaikan kalau field beda
            created_at: new Date(e.created_at).toLocaleString("id-ID"),
            subject: e.subject
        });
    });

    /* ===== AUTO WIDTH BASED ON CONTENT ===== */

    emcrSheet.columns.forEach(column => {
        let maxLength = 0;

        column.eachCell({ includeEmpty: true }, cell => {
            const length = cell.value ? cell.value.toString().length : 10;
            if (length > maxLength) {
                maxLength = length;
            }
        });

        column.width = maxLength + 2;
    });

    /* ===== FULL BORDER FOR ALL CELLS ===== */

    emcrSheet.eachRow({ includeEmpty: true }, (row) => {
        row.eachCell({ includeEmpty: true }, (cell) => {
            cell.border = {
                top: { style: "thin" },
                left: { style: "thin" },
                bottom: { style: "thin" },
                right: { style: "thin" }
            };
        });
    });

    const fileName = `Material_Request_${Date.now()}.xlsx`;

    const filePath = path.join(process.cwd(), "storage/exports", fileName);

    fs.mkdirSync(path.dirname(filePath), { recursive: true });

    await workbook.xlsx.writeFile(filePath);

    return filePath;
};