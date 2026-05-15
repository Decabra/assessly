const mongoose = require('mongoose')

const matchSchema = new mongoose.Schema({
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
    winner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team',
        default: null
    },
    tournament: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tournament',
        required: true
    },
    startTime: {
        type: Date
    },
    endTime: {
        type: Date
    },
    deathMatches: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'deathMatch'
        }
    ]
}, {
    timestamps: true
})

module.exports = mongoose.model('Match', matchSchema)
