const TeamService = require('../../services/teamServices')
const Strings = require('../../config/strings')
const asyncHandler = require('express-async-handler')
const TournamentService = require('../../services/tournamentServices')
const { StatusCodes } = require('http-status-codes')

const tournamentAuthorization = asyncHandler(async (req, res, next) => {
    const { tournamentId } = req.params
    const tournament = await TournamentService.findTournamentById(tournamentId)
    if (!tournament) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.tournamentNotFound)
    }
    const { registeredTeams } = tournament
    const teamIds = await TeamService.findTeamIds(registeredTeams)
    const isUserAuthorized =
    teamIds.some(
        (team) =>
            team.teamLead === req.user._id.toString() ||
        team.members.includes(req.user._id.toString())
    ) || req.user._id.toString() === tournament.host.toString()

    if (!isUserAuthorized) {
        res.status(StatusCodes.FORBIDDEN)
        throw new Error(Strings.unauthorizedAccess)
    }

    next()
})

module.exports = { tournamentAuthorization }
