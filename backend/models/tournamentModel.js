const Strings = require('../config/strings')
const mongoose = require('mongoose')

const tournamentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    host: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    quiz: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quiz',
        required: true
    },
    startTime: {
        type: Date,
        required: true
    },
    registeredTeams: [
        {
            team: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Team',
                required: true
            },
            points: {
                type: Number,
                default: 0
            }
        }
    ],
    matchHistory: [
        {
            match: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Match'
            }
        }
    ],
    winner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team',
        default: null
    }
}, {
    timestamps: true
})

tournamentSchema.path('registeredTeams').validate(function (value) {
    return value.length >= 2
}, Strings.minimumTeamsRegistered)

tournamentSchema.path('registeredTeams').validate(function (value) {
    const teamIds = value.map(item => item.team.toString())
    const uniqueTeamIds = new Set(teamIds)
    return teamIds.length === uniqueTeamIds.size
}, Strings.teamAlreadyRegistered)

tournamentSchema.path('startTime').validate(function (value) {
    return new Date() < value
}, Strings.startTimeInPast)

module.exports = mongoose.model('Tournament', tournamentSchema)
