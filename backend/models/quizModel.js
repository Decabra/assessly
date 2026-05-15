const Strings = require('../config/strings')
const mongoose = require('mongoose')

const QuizSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        categories: [
            {
                categoryId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Category',
                    required: true
                },
                percentage: {
                    type: Number,
                    required: true,
                    default: 100
                }
            }
        ],
        totalQuestions: {
            type: Number,
            default: 15
        },
        name: {
            type: String,
            length: 20,
            required: [true, Strings.addNameforQuiz]
        },
        description: {
            type: String,
            required: [true, Strings.addDescriptionforQuiz],
            length: 50
        },
        visibility: {
            type: String,
            enum: ['public', 'private'],
            default: 'public'
        },
        attempted_by: [{
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            },
            score: {
                type: Number,
                required: true,
                default: 0
            }
        }]
    },
    {
        timestamps: true
    }
)

QuizSchema.path('totalQuestions').validate(function (value) {
    return value >= 3
}, Strings.minimumQuestions)

module.exports = mongoose.model('Quiz', QuizSchema)
