const mongoose = require('mongoose')

const responseSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    matchId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Match',
        required: true
    },
    questionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
        required: true
    },
    selectedOptionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Library',
        required: true
    },
    score: {
        type: Number,
        required: true
    },
    lead: {
        type: Boolean,
        required: true
    },
    votes: [{
        member: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        option: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Library',
            required: true
        }
    }]
}, {
    timestamps: true
})

module.exports = mongoose.model('Response', responseSchema)
