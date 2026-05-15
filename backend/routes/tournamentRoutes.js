const express = require('express')
const router = express.Router()
const {
    postTournament,
    getTournament,
    deleteTournament,
    registerTeamInTournament,
    getHostTournaments,
    notifyTeamForTournament,
    tournamentStandings,
    getAllTournamentsOfUser,
    getTournamentMatchHistory

} = require('../controllers/tournamentController')
const { protect } = require('../middleware/auth')
// const { matchAuthorization } = require('../middleware/authorization/match')

router.post('/:quizId', protect, postTournament)
router.delete('/:id', protect, deleteTournament)
router.get('/:id', protect, getTournament)
router.put('/:tournamentId/teams', protect, registerTeamInTournament)
router.get('/host/:hostId', protect, getHostTournaments)
router.put('/:tournamentId/notifyTeams', protect, notifyTeamForTournament)
router.get('/tournaments/:id/teams', protect, tournamentStandings)
router.get('/user/allTournaments', protect, getAllTournamentsOfUser)
router.get('/history/:id', protect, getTournamentMatchHistory)
module.exports = router
