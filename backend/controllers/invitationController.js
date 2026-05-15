const asyncHandler = require('express-async-handler')
const {
    successResponse,
    sendEmail
} = require('../helpers/helpers')
const InvitationService = require('../services/invitationServices')
const Strings = require('../config/strings')
const invitationEmailTemplate = require('../templates/invitaionEmail')
const { default: mongoose } = require('mongoose')
const UserService = require('../services/usersServices')
const TeamService = require('../services/teamServices')
const inviteExpiryJob = require('../jobs/invitationExpiryJob')
const moment = require('moment')
const { StatusCodes } = require('http-status-codes')

/**
 * @desc Accept invitation
 * @route POST /api/invitations/accept
 * @access Private
 **/

const acceptInvitation = asyncHandler(async (req, res) => {
    const user = req?.user
    const invitation = await InvitationService.getInvitation(req?.body.invite)
    if (!invitation) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.invitationNotFound)
    }
    const currentTime = new Date()
    if (currentTime > invitation.expiresAt) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invitationExpired)
    }
    if (user.email !== invitation.inviteeEmail) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.inviteeNotMatched)
    }
    const userAlreadyRegisterWithTeams = await TeamService.userTeamsCountByUserId(req?.user?.id)
    if (userAlreadyRegisterWithTeams > 5) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.registeredTeamsLimit)
    }
    const team = await TeamService.getTeam(invitation.teamId)
    if (!team) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invitationInvalid)
    }
    if (team.members?.includes(user.id)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.alreadyTeamMember)
    }
    team?.members.push(user)
    await InvitationService.acceptInvitation(invitation.id)
    await TeamService.updateTeamMembers(team)
    res?.status(StatusCodes.CREATED).json(successResponse([], Strings.invitationAccepted))
})

/**
 * @desc Get all invitations of particular user
 * @route GET /api/invitations
 * @access Private
 **/

const getUserInvitations = asyncHandler(async (req, res) => {
    const user = req?.user
    const invitations = await InvitationService.getInvitationsByUser(user?.email)
    if (!invitations || invitations?.length === 0) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.invitationsNotFound)
    }
    res?.status(StatusCodes.OK).json(successResponse(invitations, Strings.invitationFetchSuccessfully))
})

/**
 * @desc Get invitations by status for particular user
 * @route GET /api/invitations
 * @access Private
 **/

const getUserInvitationsByStatus = asyncHandler(async (req, res) => {
    const user = req?.user
    const invitations = await InvitationService.getUserInvitationsByStatus(user?.email, req?.params?.status)
    if (!invitations || invitations.length === 0) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.invitationsNotFound)
    }
    res?.status(StatusCodes.OK).json(successResponse(invitations.length, Strings.invitationFetchSuccessfully))
})

/**
 * @desc Get invitation details
 * @route GET /api/invitations/:id
 * @access Public
 **/

const getInvitation = asyncHandler(async (req, res) => {
    if (!mongoose?.Types.ObjectId.isValid(req?.params.id)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidId)
    }
    const invitation = await InvitationService.getInvitation(req?.params?.id)
    if (!invitation) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.invitationNotFound)
    }
    const currentTime = new Date()
    if (currentTime > invitation.expiresAt) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invitationExpired)
    }
    const userExist = await UserService.findUser(invitation.inviteeEmail)
    if (userExist) {
        throw new Error(Strings.userExists)
    }
    res?.status(StatusCodes.OK).json(successResponse(invitation, Strings.invitationFetchSuccessfully))
})

/**
 * @desc Send team invites
 * @route POST /api/invitations
 * @access Private
 **/

const sendInvitation = asyncHandler(async (req, res) => {
    const inviter = req?.user
    const invitees = req?.body?.emails
    const teamId = req?.body?.teamId
    const match = req?.body?.matchDetails
    if (invitees.length < 1 || invitees.length > 4) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.membersLimit)
    }
    if (invitees.includes(inviter.email)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.selfInvite)
    }
    if (!match) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invitationMessageIsRequired)
    }
    const team = await TeamService.getTeam(teamId)
    if (!team) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.teamNotFound)
    }
    const invitations = []
    for (let i = 0; i < invitees.length; i++) {
        const invitation = InvitationService.newInvitation({
            inviterId: inviter.id,
            inviterName: inviter.name,
            teamId,
            teamName: team.name,
            inviteeEmail: invitees[i]
        })
        invitations.push(invitation)
    }
    await Promise.all(invitations.map(invitation => invitation.save()))
    const promises = invitations.map(async (invitation) => {
        const expiresAt = invitation.expiresAt
        const duration = moment.duration(moment(expiresAt).diff(moment())).asMilliseconds()
        await inviteExpiryJob?.add(invitation, { delay: duration })
        const invitationLink = `${process.env.FRONT_BASE_URL}/register?invite=${invitation.id}`
        const templateData = {
            teamLead: inviter.name,
            matchDetails: match,
            link: invitationLink
        }
        return sendEmail(
            inviter.name,
            invitation.inviteeEmail,
            Strings.invitationEmailSubject,
            invitationEmailTemplate(templateData)
        )
    })
    await Promise.all(promises)
    res?.status(StatusCodes.OK).json(successResponse(invitations, Strings.invitationSentSuccessfully))
})

const Invitations = {
    sendInvitation,
    getInvitation,
    getUserInvitations,
    acceptInvitation,
    getUserInvitationsByStatus
}
module.exports = Invitations
