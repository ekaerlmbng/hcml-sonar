const faqService = require("../../services/faq/faqService")
const { faqValidator } = require("../../validators/faqValidator")
const validate = require("../../middlewares/validationMiddleware")
const { success, fail } = require("../../utils/response")

exports.getAllFaq = async (req, res, next) => {
    try {
        const result = await faqService.getAllFaq(req)
        success(res, 200, "faq retrieved successfully", result)
    } catch (error) {
        next(error)
    }
}

exports.createFaq = [
    faqValidator,
    validate,
    async (req, res, next) => {
        try {
            const faq = await faqService.createFaq(req)
            success(res, 200, "Faq created successfully", faq)
        } catch (error) {
            next(error)
        }
    },
]

exports.getFaq = async (req, res, next) => {
    try {
        const result = await faqService.getFaqById(req.params.id)
        success(res, 200, result.message, result.faq)
    } catch (error) {
        next(error)
    }
}

exports.updateFaq = [
    faqValidator,
    validate,
    async (req, res, next) => {
        try {
            const result = await faqService.updateFaq(req)
            success(res, 200, result.message, result.faq)
        } catch (error) {
            next(error)
        }
    },
]

exports.deleteFaq = async (req, res, next) => {
    try {
        const result = await faqService.deleteFaq(req)
        success(res, 200, "faq deleted successfully", result)
    } catch (error) {
        next(error)
    }
}
