const express = require('express')
const { errorHandler } = require('../middleware/error')
const { filterRequestBody } = require('../middleware/filter')
const createServer = () => {
    const app = express()
    app.use(express.json())
    app.use(express.urlencoded({ extended: false }))
    app.use(filterRequestBody)
    app.use('/api/users', require('../routes/userRoutes'))
    app.use('/api/quiz', require('../routes/quizRoutes'))
    app.use('/api/library', require('../routes/libraryRoutes'))
    app.use('/api/category', require('../routes/categoryRoutes'))
    app.use('/api/tournament', require('../routes/tournamentRoutes'))
    app.use('/api/teams', require('../routes/teamRoutes'))
    app.use('/api/invitations', require('../routes/invitationRoutes'))
    app.use('/api/match', require('../routes/matchRoutes'))
    app.use('/api/deathMatch', require('../routes/deathMatchRoutes'))
    app.use('/api/persist', require('../routes/redisRoutes'))
    app.use(errorHandler)
    return app
}
module.exports = createServer
