const validate = require("../../middlewares/validationMiddleware")
const euMaterialService = require("../../services/itemCatalog/euMaterialService")
const euMaterialImageService = require("../../services/itemCatalog/euMaterialImageService")
const {
    euMaterialValidator,
    euMaterialImportValidator,
    euMaterialUpdateValidator,
} = require("../../validators/euMaterialValidator")
const {success, fail} = require("../../utils/response")
const multer = require("multer")
const path = require("path")
const fs = require("fs")
const storagePath = require('../../config/storage')

const getTempUploadDir = () => {
    const tempUploadDir = storagePath.temp || path.join(__dirname, "../../storage/temp")
    if (!fs.existsSync(tempUploadDir)) {
        fs.mkdirSync(tempUploadDir, {recursive: true})
    }
    return tempUploadDir
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const tempUploadDir = getTempUploadDir()
        cb(null, tempUploadDir)
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname)
    },
})

const upload = multer({storage})

exports.createOrUpdate = [
    euMaterialValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await euMaterialService.createOrUpdate(req)
            success(
                res,
                200,
                "eu material created or update successfully",
                result
            )
        } catch (error) {
            next(error)
        }
    },
]

exports.update = [
    euMaterialUpdateValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await euMaterialService.update(req)
            success(res, 200, "Material updated successfully")
        } catch (error) {
            next(error)
        }
    },
]

exports.listECommerce = async (req, res, next) => {
    try {
        const result = await euMaterialService.getECommerce(req)
        success(res, 200, "e-commerce catalog retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.getECommerce = async (req, res, next) => {
    try {
        const result = await euMaterialService.getECommerceDetail(
            req.params.material_number
        )
        success(
            res,
            200,
            "e-commerce catalog detail retrieved successfully",
            result
        )
    } catch (error) {
        next(error)
    }
}

exports.import = [
    upload.single("eu_material_excel"),
    euMaterialImportValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await euMaterialService.importCatalog(req)
            success(res, 200, "Material excel imported successfully", result)
        } catch (error) {
            next(error)
        }
        if (req.file) {
            fs.unlinkSync(req.file.path) // Remove the temporary uploaded file
        }
    },
]

exports.exportUpdateStock = async (req, res, next) => {
    try {
        const result = await euMaterialService.exportUpdateStock(req, res)
        res.download(result, (err) => {
            if (err) {
                fail(res, 500, "Failed to download file excel : " + err.message)
            } else {
                fs.unlinkSync(result);
            }
        });
    } catch (error) {
        next(error)
    }
}

exports.exportMaterialMovement = async (req, res, next) => {
    try {
        const result = await euMaterialService.exportMaterialMovement(req, res)

        res.download(result, (err) => {
            if (err) {
                fail(res, 500, "Failed to download file excel : " + err.message)
            } else {
                fs.unlinkSync(result);
            }
        });
    } catch (error) {
        next(error)
    }
    if (req.file) {
        fs.unlinkSync(req.file.path) // Remove the temporary uploaded file
    }
}

exports.delete = async (req, res, next) => {
    try {
        const result = await euMaterialService.deleteMaterial(req, res)
        success(res, 200, "Material deleted successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.getSohSafetyStock = async (req, res, next) => {
    try {
        const result = await euMaterialService.getSohSafetyStock(req)
        success(
            res,
            200,
            "e-commerce catalog detail retrieved successfully",
            result
        )
    } catch (error) {
        next(error)
    }
}

exports.cron = async (req, res, next) => {
    try {
        result = await euMaterialService.cron(req)
        success(res, 200, "e-commerce catalog detail retrieved successfully", 'test')
    } catch (error) {
        next(error)
    }
}

exports.exportMaterial = async (req, res, next) => {
    try {
        const result = await euMaterialService.exportMaterial(req)

        res.download(result, (err) => {
            if (err) {
                fail(res, 500, "Failed to download file excel : " + err.message)
            } else {
                fs.unlinkSync(result);
            }
        });
    } catch (error) {
        next(error)
    }

    if (req.file) {
        fs.unlinkSync(req.file.path) // Remove the temporary uploaded file
    }
}