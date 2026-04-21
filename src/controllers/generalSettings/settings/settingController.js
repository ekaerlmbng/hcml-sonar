const settingService = require("../../../services/generalSettings/settings/settingService")
const { success, fail } = require("../../../utils/response")
const sendMail = require("../../../utils/sendMail")
const multer = require("multer")
const path = require("path")
const fs = require("fs")
const storagePath = require('../../../config/storage')

exports.get = async (req, res, next) => {
    try {
        const result = await settingService
            .getByCode(req.params.code)
            .then(function (e) {
                if (e && e.data) {
                    e.data = JSON.parse(e.data)
                }
                return e
            })
        success(res, 200, "form " + result.code + " retrieved successfully", result
        )
    } catch (error) {next(error)}
}

exports.getBannerLogin = async (req, res, next) => {
    try {
        const result = await settingService
            .getByCode('banner-login') // Gunakan code 'banner-login' langsung
            .then(function (e) {
                if (!e) {
                    return { data: JSON.stringify({}) }; // Handle jika data tidak ditemukan
                }
                e.data = JSON.parse(e.data);
                return e;
            });
        success(res, 200, "Banner login retrieved successfully", result);
    } catch (error) {
        next(error);
    }
}

const getTempUploadDir = () => {
    const tempUploadDir = storagePath.temp || path.join(__dirname, "../../storage/temp")
    if (!fs.existsSync(tempUploadDir)) {
        fs.mkdirSync(tempUploadDir, { recursive: true })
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

const upload = multer({ storage }).any();

exports.update = async (req, res, next) => {
    upload(req, res, async function (err) {
        if (err instanceof multer.MulterError) {
            return fail(res, 500, "File upload error: " + err.message);
        } else if (err) {
            return fail(res, 500, "Unknown error: " + err.message);
        }
        console.log("📂 Files uploaded:", req.files);
        console.log("📩 Request body:", req.body);

        try {
            // Parse data JSON jika ada
            if (req.body.data) {
                try {
                    req.body = JSON.parse(req.body.data);
                } catch (e) {
                    console.log("Warning: Could not parse req.body.data as JSON");
                }
            }
            
            //Proses file yang diupload
            if (req.files && req.files.length > 0) {
                console.log("✅ File upload berhasil, memproses penyimpanan...");
                let uploadedFiles = [];
                
                //Buat direktori jika belum ada
                const finalUploadDir = storagePath.generalSetting || path.join(
                    __dirname,
                    "../../../../storage/generalSetting"
                );
                
                if (!fs.existsSync(finalUploadDir)) {
                    console.log("📁 Membuat direktori penyimpanan:", finalUploadDir);
                    fs.mkdirSync(finalUploadDir, {recursive: true});
                }
                
                //Proses semua file yang diupload
                for (const file of req.files) {
                    const setFilename = file.filename.replace(/\s+/g, "_");
                    const finalFilePath = path.join(finalUploadDir, setFilename);
                    console.log(`🔄 Memindahkan file ${file.path} ke ${finalFilePath}`);
                    fs.renameSync(file.path, finalFilePath);
                    uploadedFiles.push(`/generalSetting/${file.filename}`);
                }
                
                //info file ke body request
                req.body.files = uploadedFiles;
                console.log("✅ File berhasil disimpan:", req.body.files);
            }
            
            const result = await settingService.update(req).then(function (e) {
                if (e) {
                    e.data = JSON.parse(e.data);
                    return e;
                }
                return null;
            });
            
            if (!result) {
                return fail(res, 404, "Setting Not Found");
            }
            success(res, 200, "form " + result.code + " updated successfully", result);
        } catch (error) {
            // Hapus file yang sudah diupload jika terjadi error
            if (req.files) {
                for (const file of req.files) {
                    fs.existsSync(file.path) && fs.unlinkSync(file.path);
                }
            }
            next(error);
        }
    });
}

exports.testConnection = async (req, res, next) => {
    try {
        const result = await sendMail.send(req, res)
        success(res, 200, "test connection email successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.getKurs = async (req, res, next) => {
    try {
        const result = await settingService.getKurs(req, res)
        success(res, 200, "kurs usd successfully retrivied", result)
    } catch (error) {
        next(error)
    }
}