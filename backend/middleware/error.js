const logger = require('../config/logger')
const { StatusCodes } = require('http-status-codes')

const errorHandler = (err, req, res, next) => {
    let status
    const data = {
        success: false,
        message: err.message
    }
    if (err.name === 'MongoServerError' && err.code === 11000) {
        status = StatusCodes.CONFLICT
        const duplicateKeys = Object.keys(err.keyValue).join(', ')
        data.message = `${duplicateKeys} already taken`
    }
    if (err.name === 'ValidationError') {
        status = StatusCodes.BAD_REQUEST
        data.message = err._message
        data.validationErrors = Object.values(err.errors).map((val) => val.message)
    }
    if (process.env.NODE_ENV === 'development') data.stack = err.stack
    const statusCode = status || res.statusCode
    res.status(statusCode).json(data)
    logger.error(data.message)
}
module.exports = {
    errorHandler
}
