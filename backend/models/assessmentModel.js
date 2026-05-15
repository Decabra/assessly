const mongoose = require('mongoose')

const AssessmentSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        quizId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Quiz',
            required: true
        },
        attempts: [
            {
                question: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Library',
                    required: true
                },
                userResponse: {
                    type: String,
                    required: true
                },
                correctOption: {
                    type: String,
                    required: true
                },
                allOptions: [
                    {
                        option: {
                            type: String,
                            required: true
                        },
                        isCorrect: {
                            type: Boolean,
                            default: false
                        }
                    }
                ]
            }
        ],
        totalScore: {
            type: Number,
            required: true,
            default: 0
        }
    },
    {
        timestamps: true
    }
)

module.exports = mongoose.model('Assessment', AssessmentSchema)
