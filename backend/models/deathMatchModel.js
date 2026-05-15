const mongoose = require('mongoose')

const deathMatchSchema = new mongoose.Schema({
    teams: [
        {
            team: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Team',
                required: true
            },
            score: {
                type: Number,
                default: -1
            }
        }
    ],
    match: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Match',
        required: true
    },
    winner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team',
        default: null
    },
    startTime: {
        type: Date
    }
}, {
    timestamps: true
})

module.exports = mongoose.model('deathMatch', deathMatchSchema)
