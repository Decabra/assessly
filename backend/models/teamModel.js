const mongoose = require('mongoose')
const Strings = require('../config/strings')
const maxTeamMembers = 4
const teamSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    teamLead: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    members: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: 'User'
    },
    tournaments: [
        {
            name: {
                type: String
            },
            tournament: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Tournament'
            }
        }
    ]
})
teamSchema.pre('findOneAndUpdate', function (next) {
    const fieldToUpdate = this.getUpdate().$set
    if (fieldToUpdate?.members?.length > maxTeamMembers) {
        const err = new Error(Strings.teamMaxMembers)
        next(err)
    }
    else {
        next()
    }
})
module.exports = mongoose.model('Team', teamSchema)
