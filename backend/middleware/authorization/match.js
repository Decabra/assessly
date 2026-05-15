const MatchService = require('../../services/matchServices')
const Strings = require('../../config/strings')
const asyncHandler = require('express-async-handler')
const Team = require('../../models/teamModel')
const { StatusCodes } = require('http-status-codes')

const matchAuthorization = asyncHandler(async (req, res, next) => {
    const user = req?.user
    if (req?.method === 'POST' && req?.originalUrl.startsWith('/api/match/')) {
        const tournamentId = req.params.tournamentId
        const matchId = req?.body?.matchId
        const match = await MatchService.getMatch(matchId)
        if (match) {
            const teamIds = match.teams.map((team) => team.team.toString())
            const teams = await Team.find({ _id: { $in: teamIds } })
            const userTeamIds = teams
                .flatMap((team) => [team.teamLead?.toString(), ...(team.members || [])])
                .filter((id) => id != null)
            if (userTeamIds.includes(user._id.toString()) || teams.some((team) => team.teamLead?.toString() === user._id.toString() || team.members.includes(user._id.toString()))) {
                next()
            }

            else if (match.tournament.toString() !== tournamentId) {
                res?.status(StatusCodes.FORBIDDEN)
                throw new Error(Strings.unauthorizedAccess)
            }
            else {
                res?.status(StatusCodes.FORBIDDEN)
                throw new Error(Strings.unauthorizedAccess)
            }
        }
        else {
            res?.status(StatusCodes.NOT_FOUND)
            throw new Error(Strings.matchNotFound)
        }
    }
    else {
        next()
    }
})

module.exports = { matchAuthorization }
