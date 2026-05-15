const express = require('express')
const router = express.Router()
const {
    sendInvitation,
    getInvitation,
    getUserInvitations,
    acceptInvitation,
    getUserInvitationsByStatus
} = require('../controllers/invitationController')
const { protect } = require('../middleware/auth')
const { invitationAuthorization } = require('../middleware/authorization/invitation')

router.post('/accept', protect, invitationAuthorization, acceptInvitation)
router.get('/', protect, getUserInvitations)
router.get('/:id', getInvitation)
router.post('/', protect, invitationAuthorization, sendInvitation)
router.get('/getCount/:status', protect, getUserInvitationsByStatus)

module.exports = router
