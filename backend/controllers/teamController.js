const asyncHandler = require('express-async-handler')
const TournamentService = require('../services/tournamentServices')
const QuizService = require('../services/quizServices')
const TeamService = require('../services/teamServices')
const { successResponse } = require('../helpers/helpers')
const Strings = require('../config/strings')
const { default: mongoose } = require('mongoose')
const { StatusCodes } = require('http-status-codes')

/**
 * @desc Get teams by id
 * @route GET /api/teams/:id
 * @access Private
 **/

const getTeamById = asyncHandler(async (req, res) => {
    if (!mongoose?.Types.ObjectId.isValid(req?.params.id)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidTeamId)
    }
    const team = await TeamService.getTeamWithMembers(req?.params.id)
    if (!team) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.teamNotFound)
    }
    res
        ?.status(StatusCodes.OK)
        .json(
            successResponse(team, Strings.teamFetchedSuccessfully)
        )
})
/**
 * @desc post team
 * @route POST /api/teams/
 * @access Private
 **/
const postTeam = asyncHandler(async (req, res) => {
    const user = req?.user
    const { name } = req?.body
    const teamExists = await TeamService.findTeam(name)
    if (teamExists) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.teamNameTaken)
    }
    const teams = await TeamService.findTeamByLeadId(user.id)
    if (teams.length >= 5) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.teamLimitReached)
    }
    const team = await TeamService.createTeam(
        user.id,
        req?.body
    )
    if (!team) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.tournamentNotFound)
    }
    res
        ?.status(StatusCodes.CREATED)
        .json(successResponse(team, Strings.teamcreatedSuccessfully))
})

/**
 * @desc Update Team
 * @route PUT /api/teams/:id
 * @access Private
 **/
const updateTeam = asyncHandler(async (req, res) => {
    if (!mongoose?.Types.ObjectId.isValid(req?.params.id)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidTeamId)
    }
    const team = await TeamService.getTeam(req?.params.id)
    if (!team) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.teamNotFound)
    }
    const updatedTeam = await TeamService.updateTeam(req?.params.id, req?.body)
    res
        ?.status(StatusCodes.OK)
        .json(successResponse(updatedTeam, Strings.teamUpdatedSuccessfully))
})

/**
* @desc Delete team
* @route DELETE /api/teams/:id
* @access Private
**/
const deleteTeam = asyncHandler(async (req, res) => {
    const teamId = req.params.id
    if (!mongoose?.Types.ObjectId.isValid(teamId)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidTeamId)
    }
    const team = await TeamService.getTeam(teamId)
    if (!team) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.teamNotFound)
    }
    await TournamentService.removeRegisteredTeamFromTournament(team)
    await team.deleteOne()
    res
        ?.status(StatusCodes.OK)
        .json(
            successResponse({ id: teamId }, Strings.teamDeletedSuccessfully)
        )
})

/**
* @desc Get All teams
* @route GET /api/teams/
* @access Private
**/

const getAllTeams = asyncHandler(async (req, res) => {
    const teams = await TeamService.getAllTeams()
    if (!teams) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.teamNotFound)
    }
    res
        ?.status(StatusCodes.OK)
        .json(
            successResponse(teams, Strings.TeamsFetchedSuccessfully)
        )
})

/**
* @desc get all tournaments team has played
* @route Get /api/teams/:teamId/tournaments
* @access Private
**/
const getTournamentsForTeam = asyncHandler(async (req, res) => {
    const teamId = req.params.id
    if (!mongoose?.Types.ObjectId.isValid(teamId)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidTeamId)
    }
    const attemptedTournaments = await TeamService.findTournamentsForTeam(teamId)
    if (attemptedTournaments.length === 0) {
        res.status(StatusCodes.OK).json(successResponse([], Strings.tournamentNotFound))
    }
    res
        ?.status(StatusCodes.OK)
        .json(successResponse(attemptedTournaments, Strings.tournamentFetchSuccessfully))
})

/**
* @desc get team stats for user
* @route Get /api/teams/teamStats
* @access Private
**/
const getTeamStats = asyncHandler(async (req, res) => {
    const userId = req.user._id.toString()
    const teams = await TeamService.findUserTeams(userId)
    if (!teams || teams.length === 0) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.teamNotFound)
    }
    let tournamentsWon = 0
    let tournamentsLost = 0
    let tournamentsAttempted = 0
    let totalMinutes = 0
    for (const team of teams) {
        for (const tournament of team.tournaments) {
            const tournamentObj = await TournamentService.findTournamentById(tournament.tournament)
            if (tournamentObj) {
                const isUserTeam = tournamentObj.winner && tournamentObj.winner.toString() === team._id.toString()
                if (isUserTeam) {
                    tournamentsWon++
                }
                else {
                    tournamentsLost++
                }
                tournamentsAttempted++
                const quizObj = await QuizService.findQuiz(tournamentObj.quiz)
                if (quizObj) {
                    totalMinutes += quizObj.totalQuestions
                }
            }
        }
    }
    const teamStats = {
        teams,
        tournamentsWon,
        tournamentsLost,
        tournamentsAttempted,
        totalMinutes
    }
    res?.status(StatusCodes.OK).json(successResponse(teamStats, Strings.allTeamsForUserFetchedSuccessfully))
})

const Team = {
    postTeam,
    updateTeam,
    deleteTeam,
    getAllTeams,
    getTournamentsForTeam,
    getTeamById,
    getTeamStats
}

module.exports = Team
