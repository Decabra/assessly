const mongoose = require('mongoose')
const Match = require('../models/matchModel')
const Team = require('../models/teamModel')
const Tournament = require('../models/tournamentModel')
const DeathMatchService = require('../services/deathMatchServices')
const libraryService = require('../services/libraryServices')
const helper = require('../helpers/helpers')
const { getIO } = require('../utils/socket')

exports.createMatch = async function (matchData) {
    const { teamIds, tournament, startTime, endTime } = matchData
    const teams = await Team.find({ _id: { $in: teamIds } }).select('name')
    const formattedTeams = teamIds.map((id) => ({
        team: id,
        score: -1
    }))
    const newMatch = await Match.create({
        teams: formattedTeams,
        tournament,
        startTime,
        endTime
    })
    const responseData = {
        matchId: newMatch._id.toString(),
        teams: newMatch.teams.map((team) => ({
            team: team.team.toString(),
            score: team.score
        })),
        startTime: newMatch.startTime,
        endTime: newMatch.endTime
    }
    responseData.teams.forEach((team) => {
        team.name = teams.find(t => t._id.toString() === team.team.toString()).name
    })
    return responseData
}

exports.getMatch = async function (matchId) {
    return Match.findById(matchId)
}

exports.findRemainingMatches = async function (tournamentId) {
    const matches = await Match.find({ tournament: tournamentId }).exec()
    return matches.filter(match => !match.winner)
}

const addTournamentToTeams = exports.addTournamentToTeams = async function (team, tournament) {
    const { _id: teamIds } = team
    const { _id: tournamentId, name: tournamentName } = tournament

    return await Team.updateMany(
        { _id: { $in: teamIds }, 'tournaments.tournament': { $ne: tournamentId } },
        {
            $push: {
                tournaments: {
                    tournament: tournamentId,
                    name: tournamentName
                }
            }
        }
    )
}

exports.updateTeam = async function (winningTeam) {
    return await Team.findOneAndUpdate({ _id: winningTeam._id }, { $inc: { points: 1 } })
}

exports.findMatchesByIds = async function (matchIds) {
    return await Match.find({ _id: { $in: matchIds } })
}

const scoreUpdateVariable = exports.scoreUpdate = async (match, team, score) => {
    for (let i = 0; i < match.teams.length; i++) {
        if (match.teams[i].team.toString() === team._id.toString()) {
            match.teams[i].score = score
            await match.save()
        }
    }
}

const searchInMatchHistory = (tournament, matchId) => {
    for (let i = 0; i < tournament.matchHistory.length; ++i) {
        if (tournament.matchHistory[i].match.toString() === matchId.toString()) {
            return true
        }
    }
    return false
}

const updatePointsAndHistory = async (team, tournament, match) => {
    if (!searchInMatchHistory(tournament, match._id)) {
        for (let i = 0; i < tournament.registeredTeams.length; i++) {
            if (tournament.registeredTeams[i].team.toString() === team.toString()) {
                tournament.registeredTeams[i].points = tournament.registeredTeams[i].points + 1
                tournament.matchHistory.push({
                    match: match._id
                })
                await tournament.save()
                return true
            }
        }
    }
    return false
}

const setWinnerVariable = exports.setWinner = async (match, tournament) => {
    let winner = null
    if (match.teams[0].score === match.teams[1].score && match.teams[0].score !== -1 && match.teams[1].score !== -1) {
        const deathMatch = await DeathMatchService.postDeathMatch(match.id)
        match.deathMatches.push(deathMatch._id)
        await match.save()
        await sendDeathMatchQuestionSocket(tournament, match.teams, tournament.quiz, match, deathMatch)
    }
    else {
        winner = match.teams[0].score > match.teams[1].score && match.teams[1].score !== -1 ? match.teams[0].team : match.teams[1].score > match.teams[0].score && match.teams[0].score !== -1 ? match.teams[1].team : null
    }
    if (winner) {
        match.winner = winner
        await match.save()
        await updatePointsAndHistory(winner, tournament, match)
        return true
    }
    return false
}

exports.decideWinnerOnTimeEnds = async (match, tournament) => {
    const winningTeam = match.teams.filter(team => team.score > -1)
    if (winningTeam.length > 0) {
        match.winner = winningTeam[0].team
        await match.save()
        await updatePointsAndHistory(winningTeam[0].team, tournament, match)
    }
    else {
        const teams = match.teams.map(team => team.team)
        for (const teamId of teams) {
            const registeredTeam = tournament.registeredTeams.find(team => team.team.equals(teamId))
            if (registeredTeam) {
                registeredTeam.points -= 1
                await tournament.save()
            }
        }
    }
    return match
}

exports.getMatchWithTeamLead = async function (matchId) {
    const match = await Match.findById(matchId)
        .populate({
            path: 'teams.team',
            select: 'teamLead'
        })
    return match
}

exports.getMatchesOfTournament = async function (tournamentId, userId) {
    const userIdObj = mongoose.Types.ObjectId(userId)
    const tournament = await Tournament.findById(tournamentId)
    const teamIds = tournament.registeredTeams.map(team => team.team)
    const teams = await Team.find({ _id: { $in: teamIds } }).populate('members').populate('teamLead')
    const userTeam = teams.find(team => {
        const isTeamLead = team.teamLead._id.toString() === userIdObj.toString()
        const isTeamMember = team.members.some(member => member._id.toString() === userIdObj.toString())
        return isTeamLead || isTeamMember
    })
    if (!userTeam) {
        return []
    }
    const matches = await Match.find({ tournament: tournamentId }).populate('teams.team')
    const filteredMatches = matches.filter(match => {
        return match.teams.some(team => team.team._id.toString() === userTeam._id.toString())
    })
    return filteredMatches
}

exports.populateMatch = async function (matches) {
    return await Match.populate(matches, { path: 'teams.team', select: 'name' })
}

exports.findMatchesByTournamentId = async function (tournamentId) {
    return await Match.find({ tournament: tournamentId })
}

exports.deleteMatchesByTournamentId = async (tournamentId) => {
    await Match.deleteMany({ tournament: tournamentId })
}

const sendQuestionSocket = async (tournament, match, team, user, quiz, socketId) => {
    const io = getIO()
    const socket = io.sockets.sockets.get(socketId)
    if (user._id.toString() === team.teamLead.toString()) {
        let result = 0
        let totalScore = 0
        socket.on('setup', async (userData) => {
            const questions = await libraryService.getLibrary(tournament.quiz)
            // for lead to server
            if (!(io.sockets.adapter.rooms.get(userData._id))) {
                socket.join(team._id.toString())
                socket.on(`send_question${userData._id}`, async (data) => {
                    if (data.step > 0) {
                        result = await helper.verifyAnswer(data)
                        totalScore = data.score + result
                    }
                    socket.emit(`question${userData._id}`, {
                        question: questions[data.step],
                        userId: data.user._id,
                        score: totalScore
                    })

                    // send to members
                    io.to(team._id.toString()).emit(`memberQuestion${team._id.toString()}`, {
                        question: questions[data.step],
                        userId: data.user._id,
                        score: totalScore
                    })
                    if (quiz.totalQuestions <= data.step) {
                        await scoreUpdateVariable(match, team, totalScore)
                        await setWinnerVariable(match, tournament)
                        await addTournamentToTeams(team, tournament)
                    }
                })
            }
        })
    }
    return -100
}

const checkSocketInRooms = async (rooms, roomId, socketId) => {
    const roomsList = new Map(rooms)
    const roomSet = roomsList.get(roomId)
    // console.log(roomsList, roomId, roomSet)
    if (roomSet) {
        // console.log('cocomo')
        return roomSet.has(socketId)
    }
    return true
}
const memberSocket = async (tournament, team, user, quiz, match, socketId) => {
    const io = getIO()
    const socket = io.sockets.sockets.get(socketId)
    socket.on('memberSetup', async (userData) => {
        if (!(await checkSocketInRooms(socket.adapter.rooms, team._id.toString(), socket.id))) {
            socket.join(team._id.toString())
            // console.log('INSIDE MEMBER SETUP')
        }

        socket.on(`memberVote${team._id}`, async (data) => {
            if (data.step > 0) {
                io.to(team._id.toString()).emit(`sendMemberVote${team._id.toString()}`, {
                    response: data.response,
                    userName: data.user.name,
                    questionId: data.question
                })
            }
        })
    })
}

const deathMatchMemberSocket = async (tournament, team, user, quiz, deathMatch, socketId) => {
    const io = getIO()
    const socket = io.sockets.sockets.get(socketId)
    socket.on('deathMatchMemberSetup', async (userData) => {
        if (!(await checkSocketInRooms(socket.adapter.rooms, team?._id?.toString(), socket.id))) {
            socket.join(team?._id?.toString())
            // console.log('inside deathMatch setup')
        }

        socket.on(`deathMatchMemberVote${team._id}`, async (data) => {
            io.to(team._id.toString()).emit(`sendDeathMatchMemberVote${team._id.toString()}`, {
                response: data.response,
                userName: data.user.name,
                questionId: data.question
            })
        })
    })
}

const sendDeathMatchQuestionSocket = async (tournament, team, user, quiz, deathMatch, socketId) => {
    const io = getIO()
    const socket = io.sockets.sockets.get(socketId)
    // console.log('socketId', socket.id)
    // console.log('user?._id?.toString()', user?._id?.toString())
    // console.log('team?.teamLead?.toString()', team?.teamLead?.toString())
    if (user?._id?.toString() === team?.teamLead?.toString()) {
        let result = 0
        let totalScore = 0
        // console.log('almost in setup')
        socket.on('setup', async (userData) => {
            const question = await libraryService.getOneQuestion(quiz)
            // console.log('INSIDE SETUP')
            // console.log('userData', userData)
            // console.log('userData.user._id', userData.user._id)
            // for lead to server
            if (!(io.sockets.adapter.rooms.get(userData?.user?._id))) {
                socket.join(team?._id?.toString())
                // console.log('INSIDE ROOMS')
                socket.on(`send_question${userData?.user?._id}`, async (data) => {
                    // console.log('DATA: ', data)
                    result = await helper.verifyAnswer(data)
                    totalScore = data.score + result
                    // console.log('INSIDE SEND QUESTION')
                    socket.emit(`question${userData?.user?._id}`, {
                        question,
                        userId: data.user._id,
                        score: totalScore
                    })

                    // send to members
                    // console.log('checking rooms:', io.sockets.adapter.rooms.get(userData?.user?._id))
                    io.to(team?._id?.toString()).emit(`deathMatchMemberQuestion${team?._id?.toString()}`, {
                        question,
                        userId: data.user._id,
                        score: totalScore
                    })
                })
            }
        })
    }
    return -100
}

exports.simulateDeathMatch = async (tournament, teams, team, user, quiz, match, deathMatch, socketId) => {
    // console.log('tournament', tournament)
    if (user?._id?.toString() === team?.teamLead?.toString()) {
        // console.log('here')
        await sendDeathMatchQuestionSocket(tournament, team, user, quiz, deathMatch, socketId)
    }
    else {
        await deathMatchMemberSocket(tournament, team, user, quiz, deathMatch, socketId)
    }
}

exports.simulateMatch = async (tournament, match, team, user, quiz, socketId) => {
    if (user._id.toString() === team.teamLead.toString()) {
        await sendQuestionSocket(tournament, match, team, user, quiz, socketId)
    }
    else {
        await memberSocket(tournament, team, user, quiz, match, socketId)
    }
}
