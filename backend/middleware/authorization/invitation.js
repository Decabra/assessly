const asyncHandler = require('express-async-handler')
const InvitationService = require('../../services/invitationServices')
const Strings = require('../../config/strings')
const TeamService = require('../../services/teamServices')
const UserService = require('../../services/usersServices')
const { StatusCodes } = require('http-status-codes')

const invitationAuthorization = asyncHandler(async (req, res, next) => {
    let resourceId
    let resource
    const user = req?.user
    if (req?.method === 'POST' && req?.originalUrl === '/api/invitations') {
        resourceId = req?.body.teamId
        resource = await TeamService.getTeam(resourceId)
        if (resource?.teamLead?.toString() !== user.id) {
            res?.status(StatusCodes.FORBIDDEN)
            throw new Error(Strings.unauthorizedAccess)
        }
    }
    else if (req?.method === 'POST' && req?.originalUrl === '/api/invitations/accept') {
        resourceId = req?.body.invite
        resource = await InvitationService.getInvitation(resourceId)
        const invitedUser = await UserService.findUser(resource.inviteeEmail)
        if (invitedUser?.id !== user.id) {
            res?.status(StatusCodes.FORBIDDEN)
            throw new Error(Strings.unauthorizedAccess)
        }
    }
    next()
})
module.exports = { invitationAuthorization }
