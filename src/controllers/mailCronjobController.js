const { success, fail } = require("../utils/response")
const sendMailService = require("../utils/sendMail")
const crypto = require("crypto")

exports.send = async (req, res, next) => {
    try {
        const compareToken = (req.params.token === crypto.createHash('md5').update('send-email-hcml').digest('hex'))
        if(!compareToken)  {
            return fail(res, 500, 'Token not provided')
        }
        const sendMail = await sendMailService.send(req)
        success(res, 200, "send mail successfully", sendMail)
    } catch (error) {
        next(error)
    }
}