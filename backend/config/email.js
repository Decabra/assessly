const nodeMailer = require('nodemailer')
const mail = nodeMailer.createTransport({
    host: process.env.MAIL_SERVER,
    port: process.env.MAIL_SERVER_PORT,
    secure: false,
    requireTLS: true,
    auth: {
        user: process.env.EMAIL,
        pass: process.env.PASSWORD
    }
})
module.exports = mail
