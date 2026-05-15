const Invitation = require('../models/invitationModel')

const newInvitation = function (data) {
    return new Invitation(data)
}
const getInvitation = function (id) {
    return Invitation.findById(id)
}
const getInvitationsByUser = function (email) {
    return Invitation.find({ inviteeEmail: email })
}

const getUserInvitationsByStatus = function (email, status) {
    return Invitation.find({ inviteeEmail: email, status })
}

const acceptInvitation = function (invitationId) {
    return Invitation.findOneAndUpdate(
        { _id: invitationId },
        { $set: { status: 'accepted' } },
        { new: true }
    )
}
const expireInvitation = function (invitationId) {
    return Invitation.findOneAndUpdate(
        { _id: invitationId },
        { $set: { status: 'expired' } },
        { new: true }
    )
}
module.exports = {
    newInvitation,
    getInvitation,
    getInvitationsByUser,
    acceptInvitation,
    expireInvitation,
    getUserInvitationsByStatus
}
