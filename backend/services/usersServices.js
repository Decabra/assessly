const User = require('../models/userModel')

exports.getUsers = async function (id) {
    return User.findById(id)
}

exports.updateUsers = async function (id, body) {
    return User.findByIdAndUpdate(id, body, { new: true })
}

exports.findUser = async function (email) {
    return User.findOne({ email })
}

exports.createUser = async function (userPayload) {
    return User.create(userPayload)
}

exports.searchUser = async function (userPayload, userEmail) {
    const { email } = userPayload
    return User.find({
        $and: [
            { email: { $ne: userEmail } },
            {
                email: {
                    $regex: email,
                    $options: 'i'
                }
            }
        ]
    })
}

exports.findUserNameAndEmail = async function (id) {
    return User.findOne(id).select('email name')
}

exports.findUsersByIds = async function (userIds) {
    return await User.find({ _id: { $in: userIds } })
}
