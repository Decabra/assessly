const asyncHandler = require('express-async-handler')
const { successResponse } = require('../helpers/helpers')
const DeathMatchService = require('../services/deathMatchServices')
const { StatusCodes } = require('http-status-codes')
const Strings = require('../config/strings')
const TournamentService = require('../services/tournamentServices')
const MatchService = require('../services/matchServices')
const TeamService = require('../services/teamServices')
const QuizService = require('../services/quizServices')

const postDeathMatch = asyncHandler(async (req, res) => {
    const matchId = req.params.matchId

    const match = await MatchService.getMatch(matchId)
    if (match.teams[0].score === match.teams[1].score) {
        const deathMatch = await DeathMatchService.postDeathMatch(matchId)
        match.deathMatches.push(deathMatch._id)
        await match.save()
        res
            ?.status(StatusCodes.CREATED)
            .json(successResponse(deathMatch, Strings.deathmatchcreatedSuccessfully))
    }
    else {
        res.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.scoresNotEqual)
    }

    res
        ?.status(StatusCodes.CREATED)
        .json(successResponse(deathMatch, Strings.deathmatchcreatedSuccessfully))
})

const attemptDeathMatch = asyncHandler(async (req, res) => {
    const matchId = req.params.id
    const socketId = req.body.socketId
    const match = await MatchService.getMatchWithTeamLead(matchId)
    const deathMatches = await DeathMatchService.getDeathMatches(match?.deathMatches)
    const deathMatch = deathMatches.find(dm => !dm.winner)
    if (!deathMatch) {
        res.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.allDeathMatchesPlayed)
    }
    const tournament = await TournamentService.findTournamentById(match?.tournament)
    if (!tournament) {
        res.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.tournamentNotFound)
    }
    if (!match || String(match?.tournament) !== tournament?._id?.toString()) {
        res.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.matchNotFound)
    }
    // if (match.winner) {
    //     res.status(StatusCodes.BAD_REQUEST)
    //     throw new Error(Strings.matchAlreadyPlayed)
    // }
    const teams = match?.teams?.map(team => team?.team?._id).map(id => tournament?.registeredTeams?.find(registration => String(registration.team) === String(id)).team)
    if (teams.length < 2) {
        throw new Error(Strings.notEnoughTeams)
    }
    const quiz = await QuizService.findQuiz(tournament?.quiz)
    if (!quiz) {
        res.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.quizNotFound)
    }
    const userId = req?.user?._id
    const team = await TeamService.getTeamOfUserFromTeams(teams, userId)
    if (!team) {
        res.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.teamNotFound)
    }
    await MatchService.simulateDeathMatch(tournament, teams, team, req.user, quiz, match, deathMatch, socketId)

    res
        ?.status(StatusCodes.CREATED)
        .json(successResponse({
            quiz, tournament, team, match, deathMatch
        }, Strings.deathMatchAttemptedSuccessfully))
})

const deathMatch = {
    postDeathMatch,
    attemptDeathMatch
}
module.exports = deathMatch
