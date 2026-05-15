const Tournament = require('../models/tournamentModel')
const TeamService = require('./teamServices')

exports.postTournament = async function (id, body, user) {
    return await Tournament.create({
        quiz: id,
        name: body.name,
        registeredTeams: body.registeredTeams,
        startTime: body.startTime,
        host: user
    })
}

exports.deleteTournament = async function (id) {
    return await Tournament.findByIdAndDelete(id)
}

exports.findTournamentById = async function (tournamentId) {
    return await Tournament.findById(tournamentId)
}

exports.findTournamentByName = async function (body) {
    return await Tournament.findOne({ name: body.name })
}

exports.getHostTournaments = async function (hostId) {
    return await Tournament.find({ host: hostId }, { name: 1, _id: 1 })
}

exports.getTournamentWithRegTeams = function (id) {
    return Tournament.findById(id).populate('registeredTeams.team')
}

exports.getTournamentTeams = async function (tournamentId) {
    const tournament = await Tournament.findById(tournamentId)
        .populate({
            path: 'registeredTeams.team',
            select: 'name'
        })
        .populate({
            path: 'matchHistory.match',
            model: 'Match',
            populate: [
                {
                    path: 'teams',
                    select: 'name'
                },
                {
                    path: 'winner',
                    select: '_id name'
                }
            ]
        })
        .select('-__v -createdAt -updatedAt -registeredTeams._id')
    if (!tournament) {
        return null
    }
    return tournament
}

exports.GetTournaments = async function (teamIds) {
    return await Tournament.find({ 'registeredTeams.team': { $in: teamIds } })
}

exports.getTournamentMatchHistory = async function (tournamentId) {
    return await Tournament.findById(tournamentId)
        .populate({
            path: 'matchHistory.match',
            populate: { path: 'teams.team' }
        })
        .select('matchHistory')
}

exports.getAllTournamentsOfUser = async function (user) {
    const teams = await TeamService.getLeadOrMember(user)
    const teamIds = teams.map(team => team._id)
    const tournaments = await Tournament.find({
        $or: [
            { 'registeredTeams.team': { $in: teamIds } },
            { host: user._id }
        ]
    }).populate('registeredTeams.team')
    return tournaments
}

exports.UpdateTournamentById = async (tournamentId, updates) => {
    return await Tournament.findByIdAndUpdate(tournamentId, updates, { new: true })
}

exports.removeRegisteredTeamFromTournament = async function (team) {
    return await Tournament.updateMany(
        { registeredTeams: { $elemMatch: { team: team._id } } },
        { $pull: { registeredTeams: { team: team._id } } }
    )
}
