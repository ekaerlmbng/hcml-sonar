const nodemailer = require("nodemailer");
const {fail} = require("./response");
const models = require("../models")
const replaceTemplate = require('../helpers/replaceTemplate')
const {sequelize} = require("../config/database")
const otherDB = require("./otherDB");

exports.send = async (req, res) => {
    try {
        // Get Mail Cronjob
        const mailCronjob = await models.MailCronjob.findAll({
            where: {
                status: 0
            },
            order: [['created_at', 'ASC']]
        })

        for (let i of mailCronjob) {
            const transporterObj = await createTransporter()
            const source = JSON.parse(i.source)
            const mailTemplate = await models.MailTemplate.findByPk(i.mail_template_code)
            const replacedSubject = replaceTemplate.replace(mailTemplate.subject, source)
            const replacedText = (mailTemplate.type === 'plain_text') ? replaceTemplate.replace(mailTemplate.template, source) : ''

            const creatorEmail = await models.User.findOne({
                where: {user_code: source.created_by}
            })

            const requestForEmail = await models.User.findOne({
                where: {user_code: source.request_for}
            })

            let mailOptions = {}

            if (source.mcr_code) {
                const sendTo = JSON.parse(i.to)
                const toEmails = sendTo.map(u => u.email).filter(Boolean);

                let cataloguedEmail = null
                if(source?.catalogued_by){
                    cataloguedEmail = await models.User.findOne({
                        where: {user_code: source.catalogued_by}
                    })
                }

                const ccEmail = [
                    ...(source.cc_person?.map(item => item.email).filter(Boolean) || []),
                    'sst.invimart@gmail.com',
                    creatorEmail?.email,
                    requestForEmail?.email,
                    cataloguedEmail?.email,
                    'RHESA_ARVANDITYA@HCML.CO.ID'
                ].filter(Boolean);

                const uniqueCcEmail = [...new Set(ccEmail)];
                const finalCcEmail = uniqueCcEmail.filter(
                    email => !toEmails.includes(email)
                );

                mailOptions = {
                    from: '<HCML_Material_Catalog_Request@hcml.co.id>',
                    sender: `<${source.sender_email}>`,
                    to: toEmails,
                    subject: replacedSubject,
                    text: replacedText,
                    cc: finalCcEmail,
                    html: (mailTemplate.type === 'script') ? await generateMailTemplate[mailTemplate.template]('Mr / Mrs', source) : ''
                };

                try {
                    const sended = await transporterObj.transporter.sendMail(mailOptions);
                    if (sended) {
                        await models.MailCronjob.update(
                            {
                                status: 1,
                                message: 'success send mail',
                            },
                            {
                                where: {id: i.id},
                            }
                        )
                    }
                } catch (error) {
                    console.log(error)
                    await models.MailCronjob.update(
                        {
                            status: -1,
                            message: (i.message) ? `${i.message}, ${error.message}` : i.message,
                        },
                        {
                            where: {id: i.id},
                        }
                    )
                }
            } else {
                const user = JSON.parse(i.to)
                for (let j of user) {
                    const ccEmail = await otherDB.getOtherDB(`SELECT *
                                                              FROM public.employee_view
                                                              WHERE "id" = $1`, process.env.DB_PMD, [source.created_by])

                    let mailOptions = {
                        from: transporterObj.mailConfig.from_address,
                        to: j.email,
                        subject: replacedSubject,
                        text: replacedText,
                        // cc: (ccEmail && ccEmail.length > 0) ? ['sst.invimart@gmail.com', ccEmail[0].email] : ['sst.invimart@gmail.com'],
                        cc: (ccEmail && ccEmail.length > 0) ? ['sst.invimart@gmail.com', 'Ina_Melia@hcml.co.id', ccEmail[0].email] : ['sst.invimart@gmail.com', 'Ina_Melia@hcml.co.id'],
                        html: (mailTemplate.type === 'script') ? await generateMailTemplate[mailTemplate.template](j.name, source) : ''
                    };

                    try {
                        const sended = await transporterObj.transporter.sendMail(mailOptions);
                        if (sended) {
                            await models.MailCronjob.update(
                                {
                                    status: 1,
                                    message: "success send mail",
                                },
                                {
                                    where: {id: i.id},
                                }
                            )
                        }
                    } catch (error) {
                        console.log(error)
                        await models.MailCronjob.update(
                            {
                                status: -1,
                                message: (i.message) ? `${i.message}, ${error.message}` : i.message,
                            },
                            {
                                where: {id: i.id},
                            }
                        )
                    }
                }
            }
        }
        return true
    } catch (err) {
        console.log(err)
        return err
    }
}

exports.reminder = async (req, res) => {
    try {
        // Get Mail Cronjob
        const mailCronjob = await models.MailCronjob.findAll({
            where: {
                status: 1
            },
            order: [['created_at', 'ASC']]
        })

        for (let i of mailCronjob) {
            const transporterObj = await createTransporter()
            const source = JSON.parse(i.source)
            const mailTemplate = await models.MailTemplate.findByPk(i.mail_template_code)
            const replacedSubject = replaceTemplate.replace(mailTemplate.subject, source)
            const replacedText = (mailTemplate.type === 'plain_text') ? replaceTemplate.replace(mailTemplate.template, source) : ''

            // Check Source
            const emcr = await models.Emcr.findOne({
                where:{
                    mcr_code: source.mcr_code,
                }
            })

            if(emcr.status === source.status){
                const creatorEmail = await models.User.findOne({
                    where: {user_code: source.created_by}
                })

                const requestForEmail = await models.User.findOne({
                    where: {user_code: source.request_for}
                })

                let mailOptions = {}
                const sendTo = JSON.parse(i.to)
                const toEmails = sendTo.map(u => u.email);

                const ccEmail = [
                    ...(source.cc_person?.map(item => item.email).filter(Boolean) || []),
                    'sst.invimart@gmail.com',
                    creatorEmail?.email,
                    requestForEmail?.email,
                    'RHESA_ARVANDITYA@HCML.CO.ID'
                ].filter(Boolean);

                const uniqueCcEmail = [...new Set(ccEmail)];
                const finalCcEmail = uniqueCcEmail.filter(
                    email => !toEmails.includes(email)
                );

                mailOptions = {
                    from: '<HCML_Material_Catalog_Request@hcml.co.id>',
                    sender: `<${source.sender_email}>`,
                    to: toEmails,
                    subject: replacedSubject,
                    text: replacedText,
                    cc: finalCcEmail,
                    html: (mailTemplate.type === 'script') ? await generateMailTemplate[mailTemplate.template]('Mr / Mrs', source) : ''
                };

                try {
                    const sended = await transporterObj.transporter.sendMail(mailOptions);
                    if (sended) {
                        // await models.MailCronjob.destroy(
                        //     {where: {id: i.id}}
                        // )
                        await models.MailCronjob.update(
                            {
                                status: 1,
                                message: 'success send mail',
                            },
                            {
                                where: {id: i.id},
                            }
                        )
                    }
                } catch (error) {
                    console.log(error)
                    await models.MailCronjob.update(
                        {
                            status: -1,
                            message: (i.message) ? `${i.message}, ${error.message}` : i.message,
                        },
                        {
                            where: {id: i.id},
                        }
                    )
                }
            } else {
                await models.MailCronjob.destroy(
                    {where: {id: i.id}}
                )
            }
        }
        return true
    } catch (err) {
        console.log(err)
        return err
    }
}

exports.insert = async (req, res) => {
    try {
        const source = req.body.source
        source.sender_email = req.user.email
        const data = {
            mail_template_code: req.body.mail_template_code,
            source: JSON.stringify(req.body.source),
            to: JSON.stringify(req.body.to),
        }
        const mailCronjob = await models.MailCronjob.create(data)

        return true
    } catch (error) {
        throw new Error("Failed to create mail cronjob: " + error.message)
    }
}

exports.sendOtp = async (email, otp) => {
    const transporterObj = await createTransporter()
    // const email = req.body.email.toLowerCase();
    let mailOptions = {
        from: transporterObj.mailConfig.from_address,
        to: email,
        subject: "OTP LOGIN INVIMART",
        text: otp,
        html: await otpRequest(email, otp)
    };
    try {
        const send = await transporterObj.transporter.sendMail(mailOptions);
        // console.log(send);
        if (send.accepted.length === 0) {
            const err = new Error(`Failed to send OTP ${email}`);
            err.statusCode = 502;
            throw err;
        }
        return true
    } catch (error) {
        throw new Error("Failed to send OTP " + email + ":" + error.message);
    }
}

const createTransporter = async function () {
    //For Outlook
    // const generalSetting = await models.GeneralSetting.findByPk('mail-configuration')

    //For Gmail
    const generalSetting = await models.GeneralSetting.findByPk('mail-configuration-gmail')
    const mailConfig = JSON.parse(generalSetting.data)

    return {
        //For Gmail
        transporter: nodemailer.createTransport({
            host: mailConfig.host,
            port: mailConfig.port,
            auth: {
                user: mailConfig.username,
                pass: mailConfig.password
            },
        }),

        //For Outlook
        // transporter: nodemailer.createTransport({
        //     host: mailConfig.host,
        //     port: mailConfig.port,
        //     secure: false,
        //     secureConnection: false,
        //     requireTLS: true,
        //     tls: { ciphers: "SSLv3", rejectUnauthorized: false },
        // }),

        mailConfig: mailConfig,
    }
}

const generateMailTemplate = {
    approvalRequest,
    revisionRequest,
    revisionRequestMCR,
    approvalRequestMCR,
    rejectMailMCR,
    approvedMailMCR
}

async function approvalRequest(receiver, source) {
    let header = ''
    if (source.mcr_code) {
        header = `<p>Please make an approval for this
        Material Catalog Request #${source.mcr_number}</p>
    <div style="display: flex; justify-content: center">
        <a href="https://invimart-dev.ind.root/mcr/material-catalog-request/my-task/mcr-form?id=${source.id}"
           class="btn">Approval</a>
    </div>`
    } else {
        header = `<p>Please make an approval for this ${source.order_code ? 'Order' : 'Expediting'} #${source.order_code ?? source.expediting_number}</p>
                      
                      <div style="display: flex; justify-content: center">
                          <a href="${source.order_code ? `https://invimart-dev.ind.root/item-catalog/inventory-marketplace/${source.order_code}/checkout/approval` : `https://invimart-dev.ind.root/expediting/add-edit-expediting/${source.expediting_number}/approval`}" class="btn">Approval</a>
                      </div>`
    }

    return `
    <!DOCTYPE html>
      <html>
          <head>
              <style>
                body {
                  font-family: Arial, sans-serif;
                  background-color: #f4f4f4;
                  margin: 0;
                  padding: 0;
                }
                .email-container {
                  max-width: 100%;
                  background: #ffffff;
                  border-radius: 8px;
                  overflow: hidden;
                }
                .email-header {
                  background: #f5f5f5;
                  color: #000000;
                  padding: 30px;
                  text-align: center;
                  font-size: 24px;
                }
                .email-body {
                  padding: 20px;
                  color: #333333;
                  height: 480px;
                  font-size: 16px
                }
                .email-footer {
                  text-align: center;
                  background: #f4f4f4;
                  padding: 30px;
                  font-size: 12px;
                  color: #777777;
                }
                .btn {
                  display: inline-block;
                  background: #3396d4;
                  color: #ffffff;
                  text-decoration: none;
                  padding: 10px 20px;
                  border-radius: 4px;
                  margin-top: 20px;
                  justify-content: center
                }
                .btn:hover {
                  background: #45a049;
                }
              </style>
          </head>
          <body>
              <div class="email-container">
                  <div class="email-header">
                      HCML Inventory
                  </div>
                  <div class="email-body">
                      <p>Hello ${receiver}!</p>
                      ${header}
                      
                      <div style="margin-top: 40px">
                          <span>Best Regards,</span><br>
                          <span>HCML Inventory App</span>
                      </div>
                  </div>
                  <div class="email-footer">
                      &copy; ${new Date().getFullYear()} HCML. All rights reserved.
                  </div>
              </div>
          </body>
      </html>
  `
}

async function revisionRequest(receiver, source) {
    let header = ''
    if (source.mcr_code) {
        header = `<p>Please revise this Material Catalog Request #${source.mcr_number}</p>
                      
                      <div style="display: flex; justify-content: center">
                          <a href="https://invimart-dev.ind.root/mcr/material-catalog-request/my-task/mcr-form?id=${source.id}" class="btn">Approval</a>
                      </div>`
    } else {
        header = `<p>Please revise this ${source.order_code ? 'Order' : 'Expediting'} #${source.order_code ?? source.expediting_number}</p>
                      
                      <div style="display: flex; justify-content: center">
                          <a href="${source.order_code ? `https://invimart-dev.ind.root/item-catalog/inventory-marketplace/${source.order_code}/checkout/approval` : `https://invimart-dev.ind.root/expediting/add-edit-expediting/${source.expediting_number}/approval`}" class="btn">Approval</a>
                      </div>`
    }

    return `
    <!DOCTYPE html>
      <html>
          <head>
              <style>
                body {
                  font-family: Arial, sans-serif;
                  background-color: #f4f4f4;
                  margin: 0;
                  padding: 0;
                }
                .email-container {
                  max-width: 100%;
                  background: #ffffff;
                  border-radius: 8px;
                  overflow: hidden;
                }
                .email-header {
                  background: #f5f5f5;
                  color: #000000;
                  padding: 30px;
                  text-align: center;
                  font-size: 24px;
                }
                .email-body {
                  padding: 20px;
                  color: #333333;
                  height: 480px;
                  font-size: 16px
                }
                .email-footer {
                  text-align: center;
                  background: #f4f4f4;
                  padding: 30px;
                  font-size: 12px;
                  color: #777777;
                }
                .btn {
                  display: inline-block;
                  background: #3396d4;
                  color: #ffffff;
                  text-decoration: none;
                  padding: 10px 20px;
                  border-radius: 4px;
                  margin-top: 20px;
                  justify-content: center
                }
                .btn:hover {
                  background: #45a049;
                }
              </style>
          </head>
          <body>
              <div class="email-container">
                  <div class="email-header">
                      HCML Inventory
                  </div>
                  <div class="email-body">
                      <p>Hello ${receiver}!</p>
                      ${header}
                      
                      <div style="margin-top: 40px">
                          <span>Best Regards,</span><br>
                          <span>HCML Inventory App</span>
                      </div>
                  </div>
                  <div class="email-footer">
                      &copy; ${new Date().getFullYear()} HCML. All rights reserved.
                  </div>
              </div>
          </body>
      </html>
  `
}

async function approvalRequestMCR(receiver, source) {
    const user = await models.User.findOne({
        where: {user_code: source.created_by}
    })

    const requestFor = await models.User.findOne({
        where: {user_code: source.request_for}
    })

    const tableRow = (label, value1, label2, value2) => `
    <tr>
      <td class="tbl-label">${label}</td>
      <td class="tbl-value">${value1}</td>
      <td class="tbl-label">${label2}</td>
      <td class="tbl-value">${value2}</td>
    </tr>`;

    // Format request date → "20 Feb 2026"
    const releaseDate = source.created_at ? new Date(source.created_at).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }) : "-";

    // Format request time → "2/20/26, 3:53 PM"
    const releaseTime = source.created_at ? new Date(source.created_at).toLocaleString("en-US", {
        month: "numeric",
        day: "numeric",
        year: "2-digit",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    }) : "-";

    return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
        .email-container { max-width: 680px; margin: 0 auto; background: #ffffff; border-radius: 8px; overflow: hidden; }

        .email-header {
          background: #2563a8;
          color: #ffffff;
          padding: 24px 30px;
          text-align: center;
          font-size: 20px;
          font-weight: bold;
        }

        .email-body { padding: 24px 20px; color: #333333; font-size: 14px; }
        .subtitle { text-align: center; color: #444; margin-bottom: 16px; }

        .btn-wrap { text-align: center; margin-bottom: 24px; }
        .btn {
          display: inline-block;
          background: #2563a8;
          color: #ffffff !important;
          text-decoration: none;
          padding: 12px 28px;
          border-radius: 4px;
          font-size: 15px;
          font-weight: bold;
        }

        .info-table {
          width: 100%;
          border-collapse: collapse;
          border: 1px solid #d0d0d0;
          font-size: 13px;
          margin-bottom: 24px;
        }
        .info-table tr { border-bottom: 1px solid #d0d0d0; }
        .info-table tr:last-child { border-bottom: none; }
        .tbl-label {
          background: #f5f5f5;
          color: #555;
          padding: 10px 12px;
          width: 28%;
          vertical-align: middle;
          border-right: 1px solid #d0d0d0;
          font-weight: normal;
        }
        .tbl-value {
          padding: 10px 12px;
          font-weight: bold;
          width: 22%;
          border-right: 1px solid #d0d0d0;
          vertical-align: middle;
        }
        .tbl-value:last-child { border-right: none; }

        .email-footer {
          background: #e8e8e8;
          padding: 20px;
          text-align: center;
          font-size: 12px;
          color: #555;
        }
        .footer-company { font-weight: bold; margin-bottom: 6px; letter-spacing: 1px; }
      </style>
    </head>
    <body>
      <div class="email-container">

        <div class="email-header">Material Catalog Request</div>

        <div class="email-body">
          <p class="subtitle">Material Catalog Request Require Your Review for Approval</p>

          <div class="btn-wrap">
            <a href="https://invimart-dev.ind.root/mcr/material-catalog-request/my-task/mcr-form?id=${source.id}"
                class="btn">🔗 Process Document</a>
          </div>

          <table class="info-table">
            ${tableRow(
        "Request Number", source.mcr_number ?? "-",
        "Submitted By", user.name ?? "-"
    )}
            ${tableRow(
        "Request Release Date", releaseDate,
        "Request Release Time", releaseTime
    )}
            ${tableRow(
        "Request For", requestFor.name ?? "-",
        "Department", source.departement ?? "-"
    )}
            ${tableRow(
        "Request Type", source.request_type ?? "Normal",
        "", ""
    )}
          </table>
        </div>

        <div class="email-footer">
          <div class="footer-company">HCML</div>
          <div>
            Indonesia Stock Exchange (IDX), Tower 1 Lt.18, 24, dan 25,<br>
            Jalan Jendral Sudirman Kav. 52 RT. 5 / RW. 3<br>
            Senayan, Kebayoran Baru, Kota Jakarta Selatan,<br>
            Daerah Khusus Ibukota Jakarta 12190
          </div>
        </div>

      </div>
    </body>
    </html>
  `;
}

async function revisionRequestMCR(receiver, source) {
    const user = await models.User.findOne({
        where: {user_code: source.created_by}
    })
    const requestFor = await models.User.findOne({
        where: {user_code: source.request_for}
    })
    const tableRow = (label, value1, label2, value2) => `
    <tr>
      <td class="tbl-label">${label}</td>
      <td class="tbl-value">${value1}</td>
      <td class="tbl-label">${label2}</td>
      <td class="tbl-value">${value2}</td>
    </tr>`;

    // Format request date → "20 Feb 2026"
    const releaseDate = source.created_at ? new Date(source.created_at).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }) : "-";

    // Format request time → "2/20/26, 3:53 PM"
    const releaseTime = source.created_at ? new Date(source.created_at).toLocaleString("en-US", {
        month: "numeric",
        day: "numeric",
        year: "2-digit",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    }) : "-";

    return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
        .email-container { max-width: 680px; margin: 0 auto; background: #ffffff; border-radius: 8px; overflow: hidden; }

        .email-header {
          background: #2563a8;
          color: #ffffff;
          padding: 24px 30px;
          text-align: center;
          font-size: 20px;
          font-weight: bold;
        }

        .email-body { padding: 24px 20px; color: #333333; font-size: 14px; }
        .subtitle { text-align: center; color: #444; margin-bottom: 16px; }

        .btn-wrap { text-align: center; margin-bottom: 24px; }
        .btn {
          display: inline-block;
          background: #2563a8;
          color: #ffffff !important;
          text-decoration: none;
          padding: 12px 28px;
          border-radius: 4px;
          font-size: 15px;
          font-weight: bold;
        }

        .info-table {
          width: 100%;
          border-collapse: collapse;
          border: 1px solid #d0d0d0;
          font-size: 13px;
          margin-bottom: 24px;
        }
        .info-table tr { border-bottom: 1px solid #d0d0d0; }
        .info-table tr:last-child { border-bottom: none; }
        .tbl-label {
          background: #f5f5f5;
          color: #555;
          padding: 10px 12px;
          width: 28%;
          vertical-align: middle;
          border-right: 1px solid #d0d0d0;
          font-weight: normal;
        }
        .tbl-value {
          padding: 10px 12px;
          font-weight: bold;
          width: 22%;
          border-right: 1px solid #d0d0d0;
          vertical-align: middle;
        }
        .tbl-value:last-child { border-right: none; }

        .email-footer {
          background: #e8e8e8;
          padding: 20px;
          text-align: center;
          font-size: 12px;
          color: #555;
        }
        .footer-company { font-weight: bold; margin-bottom: 6px; letter-spacing: 1px; }
      </style>
    </head>
    <body>
      <div class="email-container">

        <div class="email-header">Material Catalog Request</div>

        <div class="email-body">
          <p class="subtitle">Material Catalog Request Require Your Review for Revision</p>

          <div class="btn-wrap">
            <a href="https://invimart-dev.ind.root/mcr/material-catalog-request/my-task/mcr-form?id=${source.id}"
                class="btn">🔗 Process Document</a>
          </div>

          <table class="info-table">
            ${tableRow(
        "Request Number", source.mcr_number ?? "-",
        "Submitted By", user.name ?? "-"
    )}
            ${tableRow(
        "Request Release Date", releaseDate,
        "Request Release Time", releaseTime
    )}
            ${tableRow(
        "Request For", requestFor.name ?? "-",
        "Department", source.departement ?? "-"
    )}
            ${tableRow(
        "Request Type", source.request_type ?? "Normal",
        "", ""
    )}
          </table>
        </div>

        <div class="email-footer">
          <div class="footer-company">HCML</div>
          <div>
            Indonesia Stock Exchange (IDX), Tower 1 Lt.18, 24, dan 25,<br>
            Jalan Jendral Sudirman Kav. 52 RT. 5 / RW. 3<br>
            Senayan, Kebayoran Baru, Kota Jakarta Selatan,<br>
            Daerah Khusus Ibukota Jakarta 12190
          </div>
        </div>

      </div>
    </body>
    </html>
  `;
}

async function rejectMailMCR(receiver, source) {
    const user = await models.User.findOne({
        where: {user_code: source.created_by}
    })
    const requestFor = await models.User.findOne({
        where: {user_code: source.request_for}
    })
    const tableRow = (label, value1, label2, value2) => `
    <tr>
      <td class="tbl-label">${label}</td>
      <td class="tbl-value">${value1}</td>
      <td class="tbl-label">${label2}</td>
      <td class="tbl-value">${value2}</td>
    </tr>`;

    // Format request date → "20 Feb 2026"
    const releaseDate = source.created_at ? new Date(source.created_at).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }) : "-";

    // Format request time → "2/20/26, 3:53 PM"
    const releaseTime = source.created_at ? new Date(source.created_at).toLocaleString("en-US", {
        month: "numeric",
        day: "numeric",
        year: "2-digit",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    }) : "-";

    return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
        .email-container { max-width: 680px; margin: 0 auto; background: #ffffff; border-radius: 8px; overflow: hidden; }

        .email-header {
          background: #2563a8;
          color: #ffffff;
          padding: 24px 30px;
          text-align: center;
          font-size: 20px;
          font-weight: bold;
        }

        .email-body { padding: 24px 20px; color: #333333; font-size: 14px; }
        .subtitle { text-align: center; color: #444; margin-bottom: 16px; }

        .btn-wrap { text-align: center; margin-bottom: 24px; }
        .btn {
          display: inline-block;
          background: #2563a8;
          color: #ffffff !important;
          text-decoration: none;
          padding: 12px 28px;
          border-radius: 4px;
          font-size: 15px;
          font-weight: bold;
        }

        .info-table {
          width: 100%;
          border-collapse: collapse;
          border: 1px solid #d0d0d0;
          font-size: 13px;
          margin-bottom: 24px;
        }
        .info-table tr { border-bottom: 1px solid #d0d0d0; }
        .info-table tr:last-child { border-bottom: none; }
        .tbl-label {
          background: #f5f5f5;
          color: #555;
          padding: 10px 12px;
          width: 28%;
          vertical-align: middle;
          border-right: 1px solid #d0d0d0;
          font-weight: normal;
        }
        .tbl-value {
          padding: 10px 12px;
          font-weight: bold;
          width: 22%;
          border-right: 1px solid #d0d0d0;
          vertical-align: middle;
        }
        .tbl-value:last-child { border-right: none; }

        .email-footer {
          background: #e8e8e8;
          padding: 20px;
          text-align: center;
          font-size: 12px;
          color: #555;
        }
        .footer-company { font-weight: bold; margin-bottom: 6px; letter-spacing: 1px; }
      </style>
    </head>
    <body>
      <div class="email-container">

        <div class="email-header">Material Catalog Request</div>

        <div class="email-body">
          <p class="subtitle">This Material Catalog Request has been rejected. Please see the details below.</p>

          <div class="btn-wrap">
            <a href="https://invimart-dev.ind.root/mcr/material-catalog-request/material-request/mcr-form?id=${source.id}"
                class="btn">🔗 View Details</a>
          </div>

          <table class="info-table">
            ${tableRow(
        "Request Number", source.mcr_number ?? "-",
        "Submitted By", user.name ?? "-"
    )}
            ${tableRow(
        "Request Release Date", releaseDate,
        "Request Release Time", releaseTime
    )}
            ${tableRow(
        "Request For", requestFor.name ?? "-",
        "Department", source.departement ?? "-"
    )}
            ${tableRow(
        "Request Type", source.request_type ?? "Normal",
        "", ""
    )}
          </table>
        </div>

        <div class="email-footer">
          <div class="footer-company">HCML</div>
          <div>
            Indonesia Stock Exchange (IDX), Tower 1 Lt.18, 24, dan 25,<br>
            Jalan Jendral Sudirman Kav. 52 RT. 5 / RW. 3<br>
            Senayan, Kebayoran Baru, Kota Jakarta Selatan,<br>
            Daerah Khusus Ibukota Jakarta 12190
          </div>
        </div>

      </div>
    </body>
    </html>
  `;
}

async function approvedMailMCR(receiver, source) {
    const user = await models.User.findOne({
        where: {user_code: source.created_by}
    })
    const requestFor = await models.User.findOne({
        where: {user_code: source.request_for}
    })
    const tableRow = (label, value1, label2, value2) => `
    <tr>
      <td class="tbl-label">${label}</td>
      <td class="tbl-value">${value1}</td>
      <td class="tbl-label">${label2}</td>
      <td class="tbl-value">${value2}</td>
    </tr>`;

    // Format request date → "20 Feb 2026"
    const releaseDate = source.created_at ? new Date(source.created_at).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }) : "-";

    // Format request time → "2/20/26, 3:53 PM"
    const releaseTime = source.created_at ? new Date(source.created_at).toLocaleString("en-US", {
        month: "numeric",
        day: "numeric",
        year: "2-digit",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    }) : "-";

    return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
        .email-container { max-width: 680px; margin: 0 auto; background: #ffffff; border-radius: 8px; overflow: hidden; }

        .email-header {
          background: #2563a8;
          color: #ffffff;
          padding: 24px 30px;
          text-align: center;
          font-size: 20px;
          font-weight: bold;
        }

        .email-body { padding: 24px 20px; color: #333333; font-size: 14px; }
        .subtitle { text-align: center; color: #444; margin-bottom: 16px; }

        .btn-wrap { text-align: center; margin-bottom: 24px; }
        .btn {
          display: inline-block;
          background: #2563a8;
          color: #ffffff !important;
          text-decoration: none;
          padding: 12px 28px;
          border-radius: 4px;
          font-size: 15px;
          font-weight: bold;
        }

        .info-table {
          width: 100%;
          border-collapse: collapse;
          border: 1px solid #d0d0d0;
          font-size: 13px;
          margin-bottom: 24px;
        }
        .info-table tr { border-bottom: 1px solid #d0d0d0; }
        .info-table tr:last-child { border-bottom: none; }
        .tbl-label {
          background: #f5f5f5;
          color: #555;
          padding: 10px 12px;
          width: 28%;
          vertical-align: middle;
          border-right: 1px solid #d0d0d0;
          font-weight: normal;
        }
        .tbl-value {
          padding: 10px 12px;
          font-weight: bold;
          width: 22%;
          border-right: 1px solid #d0d0d0;
          vertical-align: middle;
        }
        .tbl-value:last-child { border-right: none; }

        .email-footer {
          background: #e8e8e8;
          padding: 20px;
          text-align: center;
          font-size: 12px;
          color: #555;
        }
        .footer-company { font-weight: bold; margin-bottom: 6px; letter-spacing: 1px; }
      </style>
    </head>
    <body>
      <div class="email-container">

        <div class="email-header">Material Catalog Request</div>

        <div class="email-body">
          <p class="subtitle">This Material Catalog Request has been approved and transferred to SAP. Please see the details below.</p>

          <div class="btn-wrap">
            <a href="https://invimart-dev.ind.root/mcr/material-catalog-request/material-request/mcr-form?id=${source.id}"
                class="btn">🔗 View Details</a>
          </div>

          <table class="info-table">
            ${tableRow(
        "Request Number", source.mcr_number ?? "-",
        "Submitted By", user.name ?? "-"
    )}
            ${tableRow(
        "Request Release Date", releaseDate,
        "Request Release Time", releaseTime
    )}
            ${tableRow(
        "Request For", requestFor.name ?? "-",
        "Department", source.departement ?? "-"
    )}
            ${tableRow(
        "Request Type", source.request_type ?? "Normal",
        "", ""
    )}
          </table>
        </div>

        <div class="email-footer">
          <div class="footer-company">HCML</div>
          <div>
            Indonesia Stock Exchange (IDX), Tower 1 Lt.18, 24, dan 25,<br>
            Jalan Jendral Sudirman Kav. 52 RT. 5 / RW. 3<br>
            Senayan, Kebayoran Baru, Kota Jakarta Selatan,<br>
            Daerah Khusus Ibukota Jakarta 12190
          </div>
        </div>

      </div>
    </body>
    </html>
  `;
}

async function otpRequest(receiver, otp) {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>OTP Verification</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                background-color: #f6f6f6;
                margin: 0;
                padding: 0;
            }
            .container {
                max-width: 600px;
                margin: 20px auto;
                background-color: #ffffff;
                border-radius: 8px;
                padding: 40px;
                text-align: center;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            .title {
                font-size: 24px;
                font-weight: bold;
                color: #333333;
                margin-bottom: 30px;
            }
            .instruction-first {
                font-size: 16px;
                color: #666666;
                margin-bottom: 10px;
            }
            .instruction-second {
                font-size: 16px;
                color: hsl(0, 0%, 40%);
                margin-bottom: 10px;
            }
            .otp-code {
                font-size: 48px;
                font-weight: bold;
                color: #000000;
                letter-spacing: 10px;
                margin: 40px 0;
            }
            .expiry {
                font-size: 14px;
                color: #666666;
                margin-bottom: 5px;
            }
            .ignore {
                font-size: 14px;
                color: #666666;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="title">Your One-Time Password (OTP)</div>
            <div class="instruction-first">Hello ${receiver},</div>
            <div class="instruction-second">Please use the following OTP to continue your INVIMART login:</div>
            <div class="otp-code">${otp}</div>
            <div class="expiry">This code will expire in 15 minutes.</div>
            <div class="ignore">If you did not request this, please ignore this email.</div>
        </div>
    </body>
    </html>
    `
}