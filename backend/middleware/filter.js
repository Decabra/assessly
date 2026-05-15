const _ = require('lodash')
const Strings = require('../config/strings')
const { StatusCodes } = require('http-status-codes')

const filterRequestBody = (req, res, next) => {
    const prefix = '/api'
    let requiredParams = []
    let optionalParams = []
    // User whitelist params
    if (req.method === 'POST' && req.originalUrl === `${prefix}/users`) {
        requiredParams = ['name', 'email', 'password']
        optionalParams = ['invite', 'roles']
    }
    else if (req.method === 'POST' && req.originalUrl === `${prefix}/users/login`) {
        requiredParams = ['email', 'password']
    }
    else if (req.method === 'PUT' && req.originalUrl.startsWith(`${prefix}/users`)) {
        requiredParams = ['name']
        optionalParams = ['journeyCompleted', 'email', 'password', 'roles', 'image']
    }
    // Invitation whitelist params
    else if (req.method === 'POST' && req.originalUrl === `${prefix}/invitations`) {
        requiredParams = ['teamId', 'emails']
        optionalParams = ['matchDetails']
    }
    else if (req.method === 'POST' && req.originalUrl === `${prefix}/invitations/accept`) {
        requiredParams = ['invite']
    }
    // Team whitelist params
    else if (req.method === 'POST' && req.originalUrl === `${prefix}/team`) {
        requiredParams = ['members', 'teamLead']
    }
    else if (req.method === 'PUT' && req.originalUrl === `${prefix}/team/:id/members`) {
        requiredParams = ['email']
    }
    // Match whitelist params
    else if (req.method === 'GET' && req.originalUrl === `${prefix}/match/:tournamentId`) {
        requiredParams = ['tournamentId']
    }
    else if (req.method === 'GET' && req.originalUrl === `${prefix}/match/:matchId`) {
        requiredParams = [':matchId']
    }
    // Category whitelist params
    else if (req.method === 'POST' && req.originalUrl.startsWith(`${prefix}/category`)) {
        requiredParams = ['name']
    }
    else if (req.method === 'PUT' && req.originalUrl.startsWith(`${prefix}/category`)) {
        requiredParams = ['name']
    }
    /* Whitelist other category routes params here */
    // Quiz whitelist params
    else if (req.method === 'POST' && req.originalUrl.startsWith(`${prefix}/quiz/takeQuiz`)) {
        requiredParams = ['socketId']
    }
    else if (req.method === 'POST' && req.originalUrl.startsWith(`${prefix}/quiz/sendQuiz`)) {
        requiredParams = ['email', 'quizId']
    }
    else if (req.method === 'POST' && req.originalUrl.startsWith(`${prefix}/quiz`)) {
        requiredParams = ['name', 'totalQuestions', 'description', 'categories', 'visibility']
    }
    else if (req.method === 'PUT' && req.originalUrl.startsWith(`${prefix}/quiz/attempt`)) {
        requiredParams = ['userId']
    }
    else if (req.method === 'PUT' && req.originalUrl.startsWith(`${prefix}/quiz`)) {
        requiredParams = ['name', 'totalQuestions', 'description', 'categories', 'visibility']
    }
    /* Whitelist other quiz routes params here */
    // Library whitelist params
    else if (req.method === 'POST' && req.originalUrl.startsWith(`${prefix}/library/submit`)) {
        requiredParams = ['data']
    }
    else if (req.method === 'POST' && req.originalUrl.startsWith(`${prefix}/library`)) {
        requiredParams = [
            'statement',
            'imageUrl',
            'marks',
            'difficulty',
            'time',
            'options',
            'category'
        ]
    }
    else if (req.method === 'PUT' && req.originalUrl.startsWith(`${prefix}/library`)) {
        requiredParams = [
            'statement',
            'imageUrl',
            'marks',
            'difficulty',
            'time',
            'options',
            'category'
        ]
    }
    /* Whitelist other library routes params here */
    // Tournament whitelist params
    else if (req.method === 'POST' && req.originalUrl.startsWith(`${prefix}/tournament/register-team`)) {
        requiredParams = [
            'teamId'
        ]
    }
    else if (req.method === 'POST' && req.originalUrl.startsWith(`${prefix}/tournament/hostQuiz`)) {
        requiredParams = [
            'host'
        ]
    }
    else if (req.method === 'POST' && req.originalUrl.startsWith(`${prefix}/tournament`) && req.originalUrl.endsWith('/submit')) {
        requiredParams = [
            'data',
            'userId',
            'tournamentId'
        ]
    }
    else if (req.method === 'POST' && req.originalUrl.startsWith(`${prefix}/tournament`)) {
        requiredParams = [
            'startTime',
            'name',
            'registeredTeams'
        ]
    }
    /* Whitelist other tournament routes params here */

    // filter extra parameters
    if (requiredParams.length > 0 || optionalParams.length > 0) {
        const requestParams = _.keysIn(req.body)
        const extraParams = _.difference(requestParams, requiredParams, optionalParams)
        if (extraParams.length > 0) {
            const forbiddenParams = extraParams.join(', ')
            const data = {
                success: false,
                message: Strings.forbiddenParameters(forbiddenParams)
            }
            return res.status(StatusCodes.BAD_REQUEST).json(data)
        }
        const incomingParams = _.intersection(requiredParams, requestParams)
        if (!_.isEqual(incomingParams, requiredParams)) {
            const missingParams = _.difference(requiredParams, incomingParams).join(', ')
            const data = {
                success: false,
                message: Strings.requiredParameters(missingParams)
            }
            return res.status(StatusCodes.BAD_REQUEST).json(data)
        }
    }
    next()
}
module.exports = {
    filterRequestBody
}
