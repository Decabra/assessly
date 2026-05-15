const Strings = require('../config/strings')
const mongoose = require('mongoose')

const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, Strings.categoryNameRequired],
            unique: true
        }
    }, {
        timestamps: true
    }
)
module.exports = mongoose.model('Category', categorySchema)
