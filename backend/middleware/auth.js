const Strings = require('../config/strings')
const jwt = require('jsonwebtoken')
const asyncHandler = require('express-async-handler')
const UserModel = require('../models/userModel')
const { StatusCodes } = require('http-status-codes')

const protect = asyncHandler(async (req, res, next) => {
    let token
    if (req?.headers.authorization && req?.headers.authorization.startsWith('Bearer')) {
        try {
            token = req?.headers.authorization.split(' ')[1]
            const decoded = jwt.verify(token, process.env.JWT_SECRET)
            req.user = await UserModel.findById(decoded.id).select('-password')
            next()
        }
        catch (e) {
            console.log(e)
            res?.status(StatusCodes.UNAUTHORIZED)
            throw new Error('Not authenticated')
        }
    }
    if (!token) {
        res?.status(StatusCodes.UNAUTHORIZED)
        throw new Error('Not authenticated -no token')
    }
})

const authorizeHR = asyncHandler(async (req, res, next) => {
    if (req.user.roles.includes('HR')) {
        res.status(StatusCodes.FORBIDDEN)
        throw new Error(Strings.notAuthorized)
    }

    next()
})

const authorizeAdmin = asyncHandler(async (req, res, next) => {
    if (!req.user.roles.includes('admin')) {
        res.status(StatusCodes.FORBIDDEN)
        throw new Error(Strings.notAuthorized)
    }

    next()
})

module.exports = { protect, authorizeHR, authorizeAdmin }
