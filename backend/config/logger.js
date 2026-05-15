const { createLogger, transports, format } = require('winston')
const moment = require('moment')
const timestamp = moment().format('YYYY-MM-DD')
const logger = createLogger({
    transports: [
        new transports.File({
            dirname: 'logs',
            filename: `logs-${timestamp}`,
            level: 'info',
            format: format.combine(format.timestamp(), format.json())
        }),
        new transports.Console()
    ],
    exceptionHandlers: [
        new transports.File({
            dirname: 'logs',
            filename: `logs-${timestamp}`,
            level: 'error',
            format: format.combine(format.timestamp(), format.json())
        })
    ]
})
module.exports = logger
