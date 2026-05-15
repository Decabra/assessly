const express = require('express')
const router = express.Router()
const {
    postDeathMatch,
    attemptDeathMatch
} = require('../controllers/deathMatchController')
const { protect } = require('../middleware/auth')

router.post('/:matchId', protect, postDeathMatch)
router.post('/attempt/:id', protect, attemptDeathMatch)

module.exports = router
