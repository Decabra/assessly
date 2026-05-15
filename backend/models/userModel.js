const mongoose = require('mongoose')
const Strings = require('../config/strings')

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        length: 20,
        required: [true, Strings.pleaseAddName],
        minlength: 3
    },
    email: {
        type: String,
        required: [true, Strings.pleaseAddEmail],
        unique: true,
        length: 50,
        match: /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/
    },
    password: {
        type: String,
        required: [true, Strings.pleaseAddPassword]
    },
    roles: {
        type: [String],
        enum: ['user', 'admin', 'HR'],
        default: ['user']
    },
    image: {
        type: String,
        default: null
    },
    journeyCompleted: {
        type: Boolean,
        default: false
    }
},
{
    timestamps: true
}
)

module.exports = mongoose.model('User', UserSchema)
