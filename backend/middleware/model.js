const _ = require('lodash')
const { getRecourseModel } = require('../helpers/helpers')
const { StatusCodes } = require('http-status-codes')

const setModel = (req, res, next) => {
    const mongooseResourceModel = getRecourseModel(req)
    // filter extra parameter
    if (mongooseResourceModel) {
        const schemaAttributes = _.keys(mongooseResourceModel.schema.paths)
        const requestAttributes = _.keysIn(req.body)
        const extraAttributes = _.difference(requestAttributes, schemaAttributes)
        if (extraAttributes.length > 0) {
            const forbidden = extraAttributes.join(', ')
            const data = {
                success: false,
                message: `Forbidden parameter(s): ${forbidden}`
            }
            res.status(StatusCodes.BAD_REQUEST).json(data)
        }
    }
    next()
}
module.exports = {
    setModel
}
