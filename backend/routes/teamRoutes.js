const express = require('express')
const router = express.Router()
const {
    postTeam,
    updateTeam,
    deleteTeam,
    getAllTeams,
    getTournamentsForTeam,
    getTeamById,
    getTeamStats
} = require('../controllers/teamController')
const { protect } = require('../middleware/auth')

router.get('/:id', protect, getTeamById)
router.post('/', protect, postTeam)
router.put('/:id', protect, updateTeam)
router.delete('/:id', protect, deleteTeam)
router.get('/', protect, getAllTeams)
router.get('/:id/tournaments', protect, getTournamentsForTeam)
router.get('/team/teamStats', protect, getTeamStats)

module.exports = router
