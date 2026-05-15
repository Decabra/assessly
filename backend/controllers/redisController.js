const asyncHandler = require('express-async-handler')
const client = require('../utils/redisClient')
const { StatusCodes } = require('http-status-codes')
const { successResponse } = require('../helpers/helpers')
const Strings = require('../config/strings')
// const { getIO } = require('../utils/socket')
const getRedisData = asyncHandler(async (req, res) => {
    // const io = getIO()
    const key = req?.params?.key
    const value = await client.get(key)
    if (!value) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.redisKeyNotFound)
    }
    else {
        res?.status(StatusCodes.OK)
        res?.json(successResponse(JSON.parse(value)))
    }
})
const setRedisData = asyncHandler(async (req, res) => {
    const key = req?.params?.key
    const value = req?.body
    const result = await client.set(key, JSON.stringify(value))
    if (result !== 'OK') {
        res?.status(StatusCodes.INTERNAL_SERVER_ERROR)
        throw new Error(result)
    }
    else {
        res?.status(StatusCodes.OK)
        res?.json(successResponse([], Strings.redisDataSavedSuccessfully, false))
    }
})

const Redis = {
    getRedisData,
    setRedisData
}
module.exports = Redis
