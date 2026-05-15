const express = require('express')
const router = express.Router()
const {
    getAllMatches,
    attemptMatch,
    scheduleMatches,
    getOneMatch,
    getMatchWinner
} = require('../controllers/matchController')
const { protect } = require('../middleware/auth')
// const { matchAuthorization } = require('../middleware/authorization/match')

router.get('/:tournamentId', protect, getAllMatches)
router.post('/:tournamentId/schedule', protect, scheduleMatches)
router.post('/:tournamentId/attempt', protect, attemptMatch)
router.get('/oneMatch/:matchId', protect, getOneMatch)
router.get('/winner/:matchId', protect, getMatchWinner)

module.exports = router
