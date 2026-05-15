const asyncHandler = require('express-async-handler')
const { successResponse, sendTournamentNotificationEmails, uniqueUser } = require('../helpers/helpers')
const TournamentService = require('../services/tournamentServices')
const MatchService = require('../services/matchServices')
const TeamService = require('../services/teamServices')
const QuizService = require('../services/quizServices')
const mongoose = require('mongoose')
const Strings = require('../config/strings')
const { StatusCodes } = require('http-status-codes')

/**
 * @desc get tournament
 * @route GET /api/tournament/id
 * @access Private
 **/
const getTournament = asyncHandler(async (req, res) => {
    const tournamentId = req?.params.id
    if (!mongoose?.Types.ObjectId.isValid(tournamentId)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidTournamentId)
    }
    const tournament = await TournamentService.findTournamentById(
        tournamentId
    )
    if (!tournament) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.tournamentNotFound)
    }
    res
        ?.status(StatusCodes.OK)
        .json(successResponse(tournament, Strings.tournamentFetchSuccessfully))
})

/**
 * @desc post tournament
 * @route POST /api/tournament/
 * @access Private
 **/

const postTournament = asyncHandler(async (req, res) => {
    if (!mongoose?.Types.ObjectId.isValid(req?.params.quizId)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidQuizId)
    }
    const quiz = await QuizService.findQuiz(req?.params.quizId)
    if (!quiz) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.quizNotFound)
    }
    const registeredTeams = req.body.registeredTeams
    if (registeredTeams.length < 2) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.minimumTeamsRegistered)
    }
    await uniqueUser(registeredTeams, res)
    const existingTournament = await TournamentService.findTournamentByName(req.body)
    if (existingTournament) {
        res.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.tournamentNameAlreadyExists)
    }
    const tournament = await TournamentService.postTournament(req?.params?.quizId, { ...req?.body }, req.user)
    if (!tournament) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.tournamentNotFound)
    }
    await sendTournamentNotificationEmails(tournament)
    res.status(StatusCodes.CREATED).json(successResponse(tournament, Strings.tournamentCreatedSuccessfully))
})

/**
 * @desc Delete Tournament
 * @route DELETE /api/Tournament/:id
 * @access Private
 **/
const deleteTournament = asyncHandler(async (req, res) => {
    if (!mongoose?.Types.ObjectId.isValid(req?.params.id)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidTournamentId)
    }
    const tournament = await TournamentService.deleteTournament(req?.params?.id)
    if (!tournament) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.tournamentNotFound)
    }
    else {
        res
            ?.status(StatusCodes.OK)
            .json(successResponse(tournament, Strings.tournamentDeletedSuccessfully))
    }
})

/**
 * @desc register a new team in tournament
 * @route PUT /api/tournament/:tournamentId/teams
 * @access Private
 **/
const registerTeamInTournament = asyncHandler(async (req, res) => {
    const { tournamentId } = req.params
    const { teamId } = req.body
    const team = await TeamService.getTeam(teamId)
    if (!team) {
        res.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.teamNotFound)
    }
    const tournament = await TournamentService.getTournamentWithRegTeams(tournamentId)
    if (!tournament) {
        res.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.tournamentNotFound)
    }
    if (tournament.registeredTeams.some(registration => registration.team.equals(teamId))) {
        res.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.teamAlreadyRegistered)
    }
    await uniqueUser(tournament.registeredTeams, res, team)
    tournament.registeredTeams.push({ team })
    await tournament.save()
    res.json(successResponse(tournament, Strings.teamRegisteredSuccessfully))
})

/**
 * @desc get all tournaments made by host
 * @route GET /api/tournament/host/:hostId
 * @access Private
 **/
const getHostTournaments = asyncHandler(async (req, res) => {
    const hostId = req?.params.hostId

    if (!mongoose?.Types.ObjectId.isValid(hostId)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidUserId)
    }
    const tournaments = await TournamentService.getHostTournaments(
        hostId
    )
    if (tournaments.length === 0) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.tournamentNotFound)
    }
    res
        ?.status(StatusCodes.OK)
        .json(successResponse(tournaments, Strings.tournamentFetchSuccessfully))
})

/**
 * @desc send email to team members
 * @route GET /api/tournament/
 * @access Private
 **/
const notifyTeamForTournament = asyncHandler(async (req, res) => {
    const tournamentId = req.params.tournamentId
    if (!mongoose?.Types.ObjectId.isValid(tournamentId)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidTournamentId)
    }
    const tournament = await TournamentService.findTournamentById(tournamentId)
    if (!tournament) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.tournamentNotFound)
    }
    await sendTournamentNotificationEmails(tournament)
    res.json(successResponse(Strings.emailSentSuccessfully))
})

/**
 * @desc get teamslist in decsending order of score
 * @route GET /api/tournament/tournaments/:id/teams
 * @access Private
 **/
const tournamentStandings = asyncHandler(async (req, res) => {
    const tournamentId = req.params.id
    if (!mongoose?.Types.ObjectId.isValid(tournamentId)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidTournamentId)
    }
    const tournament = await TournamentService.getTournamentTeams(tournamentId)
    if (!tournament) {
        res.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.tournamentsNotFound)
    }
    const teams = {}
    tournament.registeredTeams.forEach(({ team, points }) => {
        teams[team._id.toString()] = {
            id: team._id.toString(),
            team: team.name,
            points,
            wins: 0,
            losses: 0
        }
    })
    for (const match of tournament.matchHistory) {
        const { teams: matchTeams, winner } = match.match
        const winnerId = winner?.toString()
        if (winnerId) {
            const winningTeamObj = matchTeams.find((teamObj) => teamObj.team.toString() !== winnerId)
            if (winningTeamObj) {
                const winningTeamId = winningTeamObj.team.toString()
                const losingTeamObj = matchTeams.find((teamObj) => teamObj.team.toString() !== winnerId && teamObj.team.toString() !== winningTeamId)
                const losingTeamId = losingTeamObj.team.toString()
                teams[winningTeamId].wins += 1
                teams[losingTeamId].losses += 1
            }
        }
    }
    const matchIds = tournament.matchHistory.map(m => m.match)
    const matches = await MatchService.findMatchesByIds(matchIds)
    const isAllMatchesPlayed = matches.every(m => m.winner != null)

    if (!isAllMatchesPlayed) {
        throw new Error(Strings.tournamentNotFinished)
    }
    const teamPoints = {}
    for (const match of matches) {
        const winnerId = String(match.winner._id)
        teamPoints[winnerId] = (teamPoints[winnerId] || 0) + 1
    }
    let maxPoints = -1
    let winningTeamId = null
    for (const { team } of tournament.registeredTeams) {
        const points = teamPoints[String(team._id)] || 0
        if (points > maxPoints) {
            maxPoints = points
            winningTeamId = String(team._id)
        }
    }
    if (!winningTeamId) {
        throw new Error(Strings.noWinnerFound)
    }
    await TournamentService.UpdateTournamentById(tournamentId, { winner: winningTeamId })//
    const winningTeam = await TeamService.getTeam(winningTeamId)
    if (!winningTeam) {
        throw new Error(Strings.teamNotFound)
    }
    const response = Object.values(teams)
        .map(({ team, points, wins, losses, id }) => {
            const isWinner = winningTeamId === id
            return {
                team,
                points,
                wins,
                losses,
                isWinner
            }
        })
        .sort((a, b) => {
            if (b.points === a.points) {
                if (b.wins === a.wins) {
                    if (b.losses === a.losses) {
                        return b.diff - a.diff
                    }
                    return a.losses - b.losses
                }

                return b.wins - a.wins
            }
            return b.points - a.points
        })
    res.json(successResponse(response, Strings.TeamsFetchedSuccessfully))
})

/**
* @desc Get All tournaments a user team is registered in
* @route GET /api/tournaments/
* @access Private
**/
const getAllTournamentsOfUser = asyncHandler(async (req, res) => {
    const user = req.user
    const tournaments = await TournamentService.getAllTournamentsOfUser(user)
    if (!tournaments || tournaments.length === 0) {
        res.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.tournamentsNotFound)
    }
    res.status(StatusCodes.OK).json(successResponse(tournaments, Strings.tournamentsFetchedSuccessfully))
})

/**
* @desc Get matchHistory of tournament
* @route GET /api/tournament/:id
* @access Private
**/
const getTournamentMatchHistory = asyncHandler(async (req, res) => {
    const tournamentId = req.params.id
    if (!mongoose?.Types.ObjectId.isValid(tournamentId)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidTournamentId)
    }
    const tournament = await TournamentService.getTournamentMatchHistory(tournamentId)
    if (!tournament || !tournament.matchHistory) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.matchNotFound)
    }
    const matchHistory = tournament.matchHistory.map((match) => {
        const teams = match?.match?.teams?.map((team) => {
            return {
                team: team?.team?.name,
                score: team?.score,
                _id: team?._id
            }
        })
        return {
            match: {
                ...(match?.match?.toObject() ?? {}),
                teams
            },
            _id: match?._id
        }
    })
    res.status(StatusCodes.OK).json(successResponse(matchHistory, Strings.matchesFetchedSuccessfully))
})

const Tournaments = {
    postTournament,
    deleteTournament,
    getTournament,
    registerTeamInTournament,
    getHostTournaments,
    notifyTeamForTournament,
    tournamentStandings,
    getAllTournamentsOfUser,
    getTournamentMatchHistory
}
module.exports = Tournaments
