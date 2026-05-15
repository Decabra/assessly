const mongoose = require('mongoose')
const { StatusCodes } = require('http-status-codes')
const jwt = require('jsonwebtoken')
const Strings = require('../config/strings')
const mail = require('../config/email')
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '1d'
    }, null)
}
const TeamService = require('../services/teamServices')
const libraryService = require('../services/libraryServices')
const TournamentService = require('../services/tournamentServices')
const UserService = require('../services/usersServices')

const successResponse = (data, msg = 'Request processed successfully', returnEmptyData = true) => {
    const response = {
        success: true,
        message: msg
    }
    if (Object.keys(data).length > 0 || data.length > 0) {
        response.data = data
    }
    else if (returnEmptyData) {
        response.data = data
    }
    return response
}

const sendEmail = (fromName, toEmail, emailSubject, body) => {
    const mailOptions = {
        from: {
            name: fromName,
            address: process.env.EMAIL
        },
        to: toEmail,
        subject: emailSubject,
        html: body
    }
    return mail?.sendMail(mailOptions)
}

const generateRoundRobinSchedule = (teams, tournamentId) => {
    const matches = []
    for (let i = 0; i < teams.length - 1; i++) {
        for (let j = i + 1; j < teams.length; j++) {
            matches.push({
                teams: [
                    { _id: teams[i]._id, name: teams[i].name },
                    { _id: teams[j]._id, name: teams[j].name }
                ],
                tournamentId
            })
        }
    }
    return matches
}

const sendTournamentNotificationEmails = async (tournament) => {
    const tournamentForEmail = await TournamentService.getTournamentWithRegTeams(tournament._id)
        .populate('registeredTeams.team')
        .exec()
    const tournamentName = tournamentForEmail.name
    const host = await UserService.findUserNameAndEmail(tournamentForEmail.host)
    for (const item of tournamentForEmail.registeredTeams) {
        const team = item.team
        const teamName = team.name
        const teamLead = await UserService.getUsers(team.teamLead)
        const teamMembers = await UserService.findUsersByIds(team.members)

        const emailAddresses = [teamLead.email, ...teamMembers.map(user => user.email)]
        await sendTournamentRegistrationEmails(host, emailAddresses, tournamentName, teamName)
    }
}

const sendTournamentRegistrationEmails = async (host, emailAddresses, tournamentName, teamName) => {
    const fromName = host.name
    const toEmail = emailAddresses.join(', ')
    const emailSubject = Strings.notificationEmailSubject(tournamentName, teamName)
    const emailBody = Strings.notificationEmailBody(tournamentName, teamName, fromName)
    await sendEmail(fromName, toEmail, emailSubject, emailBody)
}

const verifyAnswer = async function ({ answer }) {
    const question = await libraryService.getQuestionById(answer.question)

    if (answer.value === '') {
        return 0
    }
    if (question) {
        for (let i = 0; i < question.options.length; i++) {
            if (answer.value === question.options[i]._id.toString()) {
                if (question.options[i].status === true) {
                    return question.marks
                }
                else {
                    return 0
                }
            }
        }
    }
}

const uniqueUser = async function (registeredTeams, res, invitedTeam = null) {
    const teamIds = registeredTeams.map(team => team.team)
    const teams = await TeamService.getTeamsByIds(teamIds)
    if (invitedTeam) {
        teams.push(invitedTeam)
    }
    const teamLeads = []
    const teamMembers = []
    for (const team of teams) {
        if (!team) {
            res?.status(StatusCodes.BAD_REQUEST)
            throw new Error(Strings.invalidTeamId)
        }
        for (const member of team.members) {
            teamMembers.push({ userId: member, role: 'member', teamName: team.name })
        }
        teamLeads.push({ userId: team.teamLead, role: 'teamLead', teamName: team.name })
    }
    const allUsers = [...teamLeads, ...teamMembers]
    const duplicateUsers = allUsers.filter((obj, index, self) => {
        return self.some((innerObj, innerIndex) => {
            return innerIndex !== index && innerObj.userId.toString() === obj.userId.toString()
        })
    })
    if (duplicateUsers.length > 0) {
        const duplicateUserId = duplicateUsers[0].userId
        const duplicateUser = await UserService.getUsers(duplicateUserId)
        let duplicationMessage = `${duplicateUser?.name} registered in multiple teams. `
        duplicateUsers.forEach((user, index) => {
            const role = user.role.replace(/([A-Z])/g, ' $1').toLowerCase()
            duplicationMessage += `Team ${index + 1}:  ${user.teamName} as ${role}.`
        })
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.duplicateUser(duplicationMessage))
    }
}

const createGroups = (teams, groupSize) => {
    const numTeams = teams.length
    const numGroups = Math.ceil(numTeams / groupSize)

    const groups = []

    for (let i = 0; i < numGroups; i++) {
        const group = {
            letter: String.fromCharCode(65 + i),
            teams: []
        }

        for (let j = 0; j < groupSize; j++) {
            const teamIndex = i * groupSize + j
            if (teamIndex >= numTeams) {
                break
            }
            group.teams.push(teams[teamIndex])
        }
        if (group.teams.length === 0) {
            continue
        }

        groups.push(group)
    }
    return groups
}

const getRecourseModel = (request) => {
    let model
    const resourceName = request?.originalUrl.split('/')[2]
    if (resourceName === 'users') {
        model = 'User'
    }
    else if (resourceName === 'category') {
        model = 'Category'
    }
    else if (resourceName === 'quiz') {
        model = 'Quiz'
    }
    else if (resourceName === 'library') {
        model = 'Library'
    }
    else if (resourceName === 'tournament') {
        model = 'Tournament'
    }
    else if (resourceName === 'teams') {
        model = 'Team'
    }
    else if (resourceName === 'match') {
        model = 'Match'
    }
    else if (resourceName === 'invitations') {
        model = 'Invitation'
    }
    return mongoose.model(model)
}

module.exports = {
    generateRoundRobinSchedule,
    successResponse,
    generateToken,
    sendEmail,
    createGroups,
    sendTournamentRegistrationEmails,
    getRecourseModel,
    sendTournamentNotificationEmails,
    uniqueUser,
    verifyAnswer
}
