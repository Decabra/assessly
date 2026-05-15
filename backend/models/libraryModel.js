const Strings = require('../config/strings')
const mongoose = require('mongoose')

const librarySchema = new mongoose.Schema(
    {
        statement: {
            type: String,
            minlength: 5,
            required: [true, Strings.statementisRequired]
        },
        imageUrl: {
            type: String
        },
        marks: {
            type: Number,
            default: 1,
            validate: {
                validator: Number.isInteger,
                message: Strings.marksValue
            }
        },
        difficulty: {
            type: String,
            enum: ['E', 'M', 'H'],
            default: 'E'
        },
        time: {
            type: Number,
            default: 60
        },
        options: [
            {
                value: {
                    type: String
                    // required: [true, 'Please add a value for option']
                },
                status: {
                    type: Boolean,
                    default: false
                }
            }
        ],
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: [true, Strings.categoryRequired]
        }

    }, {
        timestamps: true
    }
)
module.exports = mongoose.model('Library', librarySchema)
