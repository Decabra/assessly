const mongoose = require('mongoose')

const InvitationSchema = new mongoose.Schema(
    {
        inviterId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User'
        },
        inviterName: {
            type: String,
            required: true
        },
        teamId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'Team'
        },
        teamName: {
            type: String,
            required: true
        },
        inviteeEmail: {
            type: String,
            required: true,
            trim: true
        },
        status: {
            type: String,
            enum: ['pending', 'accepted', 'expired'],
            default: 'pending'
        },
        expiresAt: {
            type: Date,
            required: true,
            default: () => new Date(Date.now() + 24 * 60 * 60 * 1000)
        }
    },
    {
        timestamps: true
    }
)

module.exports = mongoose.model('Invitation', InvitationSchema)
