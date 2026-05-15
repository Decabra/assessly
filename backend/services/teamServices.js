const Tournament = require('../models/tournamentModel')
const Team = require('../models/teamModel')

exports.createTeam = async function (id, body) {
    return await Team.create({
        teamLead: id,
        name: body.name
    })
}

exports.getTeam = async function (id) {
    return Team.findById(id)
}

exports.getTeamWithMembers = async function (id) {
    return Team.findById(id).populate({ path: 'members', select: 'name email image' })
}

exports.userTeamsCountByUserId = async function (userId) {
    return Team.countDocuments({ members: userId })
}

exports.updateTeam = async function (id, body) {
    return Team.findByIdAndUpdate(id, body, { new: true })
}

exports.getFinalTeam = async function (teamId) {
    return Team.findById(teamId).populate('teamLead')
}

exports.findTeam = async function (name) {
    return Team.findOne({ name })
}

exports.findTeamByLeadId = async function (id) {
    return Team.find({ teamLead: id })
}

exports.updateTeamMembers = async function (updatedTeam) {
    return Team.findOneAndUpdate(
        { _id: updatedTeam?.id },
        { $set: { members: updatedTeam?.members } },
        { new: false }
    )
}

exports.findUserTeams = async function (userId) {
    return await Team.find({ $or: [{ teamLead: userId }, { members: userId }] })
        .populate({
            path: 'teamLead',
            select: 'name'
        })
        .exec()
}

exports.getAllTeams = async function () {
    return await Team.find({})
}

exports.findTournamentsForTeam = async (teamId) => {
    return await Tournament
        .find({ 'registeredTeams.team': teamId })
        .select('_id name')
        .exec()
}

const isMember = async (userId, team) => {
    for (let i = 0; i < team.members.length; i++) {
        if (userId.toString() === team.members[i].toString()) {
            return true
        }
    }
    return false
}

const isLead = async (userId, team) => {
    if (userId.toString() === team.teamLead.toString()) {
        return true
    }
    return false
}

const isInTeam = async (userId, team) => {
    if (await isLead(userId, team) || await isMember(userId, team)) {
        return true
    }
    return false
}

exports.getTeamOfUserFromTeams = async (teams, userId) => {
    for (let i = 0; i < teams.length; i++) {
        const team = await Team.findById(teams[i])
        if (await isInTeam(userId, team)) {
            return team
        }
    }
    return null
}

exports.getLeadOrMember = async function (user) {
    return await Team.find({ $or: [{ teamLead: user._id }, { members: user._id }] })
}

exports.getTeamsByIds = async (teamIds) => {
    return await Team.find({
        _id: { $in: teamIds }
    })
}

exports.getTeamsWithNames = async function (teamIds) {
    const teamObjectIds = teamIds.map((team) => team.team)
    const teams = await Team.find({ _id: { $in: teamObjectIds } })
    return teams.map((team) => ({
        _id: team._id,
        name: team.name
    }))
}

exports.findTeamIds = async function (registeredTeams) {
    const teamIds = registeredTeams.map(team => team.team)
    const teams = await Team.find({ _id: { $in: teamIds } })
        .select('teamLead members')
        .exec()

    const teamMembers = teams.map(team => {
        const members = [team.teamLead, ...team.members]
        return {
            teamLead: team.teamLead.toString(),
            members: members.map(member => member.toString())
        }
    })

    return teamMembers
}

exports.getTeamNames = async function (match) {
    return await Team.find({ _id: { $in: match.teams.map(team => team.team) } })
}
