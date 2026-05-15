const asyncHandler = require('express-async-handler')
const mongoose = require('mongoose')
const { StatusCodes } = require('http-status-codes')
const Strings = require('../config/strings')
const {
    successResponse,
    generateRoundRobinSchedule,
    createGroups
} = require('../helpers/helpers')
const TournamentService = require('../services/tournamentServices')
const MatchService = require('../services/matchServices')
const quizService = require('../services/quizServices')
const TeamService = require('../services/teamServices')
const matchWinnerJob = require('../jobs/matchWinnerJob')

/**
* @desc get all matches
* @route Get /api/match/
* @access Private
**/
const getAllMatches = asyncHandler(async (req, res) => {
    if (!mongoose?.Types.ObjectId.isValid(req.params.tournamentId)) {
        res.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidTournamentId)
    }
    const tournament = await TournamentService.findTournamentById(req.params.tournamentId)
    if (!tournament) {
        res.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.tournamentNotFound)
    }
    const matches = await MatchService.getMatchesOfTournament(req.params.tournamentId, req.user._id)
    if (matches.length === 0) {
        res.status(StatusCodes.OK).json(Strings.matchNotFound)
    }
    const populatedMatches = await MatchService.populateMatch(matches)
    res.status(StatusCodes.OK).json(successResponse(populatedMatches, Strings.matchesFetchedSuccessfully))
})

/**
* @desc get one match
* @route Get /api/match/:id
* @access Private
**/
const getOneMatch = asyncHandler(async (req, res) => {
    const matchId = req.params.matchId
    if (!mongoose?.Types.ObjectId.isValid(matchId)) {
        res
            ?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidMatchId)
    }
    const match = await MatchService.getMatchWithTeamLead(matchId)
    if (!match) {
        res.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.matchNotFound)
    }
    res
        ?.status(StatusCodes.OK)
        .json(successResponse(match, Strings.matchFetchedSuccessfully))
})

/**
* @desc schedule matches for tournament
* @route POST /api/match/:tournamentId/schedule
* @access Private
**/
const scheduleMatches = asyncHandler(async (req, res) => {
    const { tournamentId } = req.params
    const tournament = await TournamentService.findTournamentById(tournamentId)
    if (!tournament) {
        res.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.tournamentNotFound)
    }
    const { registeredTeams, startTime, quiz } = tournament
    const teamsWithNames = await TeamService.getTeamsWithNames(registeredTeams)
    if (teamsWithNames.length < 2) {
        res.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.notEnoughTeams)
    }
    const quizData = await quizService.findQuizOfTournament(quiz)
    if (!quizData) {
        res.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.quizNotFound)
    }
    const existingMatches = await MatchService.findMatchesByTournamentId(tournamentId)
    if (existingMatches.length > 0) {
        await MatchService.deleteMatchesByTournamentId(tournamentId)
    }
    const groupSize = req.body.groupSize || 20
    let matches = []
    if (teamsWithNames.length <= groupSize) {
        matches = generateRoundRobinSchedule(teamsWithNames, tournamentId)
    }
    else {
        const groups = createGroups(teamsWithNames, groupSize)
        for (let i = 0; i < groups.length; i++) {
            const groupMatches = generateRoundRobinSchedule(groups[i].teams, tournamentId)
            matches = matches.concat(groupMatches)
        }
    }
    const buffer = 5
    const matchTime = quizData.totalQuestions
    let matchStartTime = startTime.getTime() + buffer * 60000
    const scheduledMatches = []
    for (const match of matches) {
        const matchEndTime = matchStartTime + matchTime * 60000
        const teamIds = match.teams.map((team) => team._id)
        const scheduledMatch = await MatchService.createMatch({
            teamIds,
            tournament: tournamentId,
            startTime: new Date(matchStartTime),
            endTime: new Date(matchEndTime)
        })
        const duration = matchEndTime - matchStartTime
        const jobData = {
            scheduledMatch,
            tournament
        }
        await matchWinnerJob.add(jobData, { delay: duration })
        // For testing purpose you can uncomment the below line
        // await matchWinnerJob.add(jobData, { delay: 1000 })
        scheduledMatches.push(scheduledMatch)
        matchStartTime = matchEndTime + buffer * 60000
    }
    await tournament.save()
    res.status(StatusCodes.NO_CONTENT).json(successResponse(Strings.matchesScheduledSuccessfully))
})

/**
* @desc attempt matches of tournament
* @route POST /api/match/:tournamentId/attempt
* @access Private
**/
const attemptMatch = asyncHandler(async (req, res) => {
    const { tournamentId } = req.params
    const matchId = req.body.matchId
    const socketId = req.body.socketId
    const tournament = await TournamentService.findTournamentById(tournamentId)
    if (!tournament) {
        res.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.tournamentNotFound)
    }
    const match = await MatchService.getMatch(matchId)
    if (!match || String(match.tournament) !== tournamentId) {
        res.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.matchNotFound)
    }
    if (match.winner) {
        res.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.matchAlreadyPlayed)
    }
    const teams = match.teams.map(team => team.team._id).map(id => tournament.registeredTeams.find(registration => String(registration.team) === String(id)).team)
    if (teams.length < 2) {
        throw new Error(Strings.notEnoughTeams)
    }
    const quiz = await quizService.findQuiz(tournament.quiz)
    if (!quiz) {
        res.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.quizNotFound)
    }
    const userId = req.user._id

    const team = await TeamService.getTeamOfUserFromTeams(teams, userId)
    if (!team) {
        res.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.teamNotFound)
    }
    await MatchService.simulateMatch(tournament, match, team, req.user, quiz, socketId)
    res
        ?.status(StatusCodes.CREATED)
        .json(successResponse({
            quiz, tournament, team, match
        }, Strings.matchAttemptedSuccessfully))
})

/**
* @desc get one match winner
* @route Get /api/match/winner/:id
* @access Private
**/

const getMatchWinner = asyncHandler(async (req, res) => {
    const { matchId } = req.params
    if (!mongoose?.Types.ObjectId.isValid(matchId)) {
        res
            ?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidMatchId)
    }
    const match = await MatchService.getMatch(matchId)
    if (!match) {
        throw new Error(Strings.matchNotFound)
    }
    const winnerTeam = await TeamService.getTeam(match.winner)
    if (!winnerTeam) {
        throw new Error(Strings.winnerNotFound)
    }
    const teams = await TeamService.getTeamNames(match)
    const response = {
        teams: match.teams.map(team => ({
            name: teams.find(t => t._id.toString() === team.team.toString()).name,
            score: team.score,
            isWinner: team.team.toString() === winnerTeam._id.toString()
        }))
    }
    res
        ?.status(StatusCodes.OK)
        .json(successResponse(response, Strings.matchWinnerFetchedSuccessfully))
})

const match = {
    getAllMatches,
    scheduleMatches,
    attemptMatch,
    getOneMatch,
    getMatchWinner
}

module.exports = match
