const asyncHandler = require('express-async-handler')
const bcrypt = require('bcryptjs')
const { successResponse, sendEmail } = require('../helpers/helpers')
const registerationEmailTemplate = require('../templates/registerationEmail')
const UserService = require('../services/usersServices')
const Strings = require('../config/strings')
const { default: mongoose } = require('mongoose')
const helpers = require('../helpers/helpers')
const InvitationService = require('../services/invitationServices')
const TeamService = require('../services/teamServices')
const Team = require('../models/teamModel')
const { StatusCodes } = require('http-status-codes')

/**
 * @desc Get user
 * @route GET /api/users/:id
 * @access Public
 **/
const getUser = asyncHandler(async (req, res) => {
    if (!mongoose?.Types.ObjectId.isValid(req?.params.id)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidUserId)
    }
    const user = await UserService.getUsers(req?.params?.id)
    if (!user) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.userNotFound)
    }
    res?.status(StatusCodes.OK).json(successResponse(user, Strings.userFetchSuccessfully))
})

/**
 * @desc Get user by email
 * @route GET /api/users/email
 * @access Public
 **/
const getUserByEmail = asyncHandler(async (req, res) => {
    const user = await UserService.findUser(req?.body?.email)
    if (!user) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.userNotFound)
    }
    res?.status(StatusCodes.OK).json(successResponse(user, Strings.userFetchSuccessfully))
})

/**
 * @desc Authenticate user
 * @route POST /api/users/login
 * @access Public
 **/
const loginUser = asyncHandler(async (req, res) => {
    const {
        email,
        password
    } = req?.body
    const user = await UserService.findUser(email)
    if (user && (await bcrypt.compare(password, user.password))) {
        const data = {
            _id: user.id,
            name: user.name,
            email: user.email,
            token: helpers.generateToken(user._id),
            role: user.roles
        }
        res?.status(StatusCodes.CREATED).json(successResponse(data, Strings.userLoggedInSuccessfully))
    }
    else {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error('Invalid credentials')
    }
})

/**
 * @desc Register user
 * @route POST /api/users
 * @access Public
 **/
const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password, invite, roles } = req?.body
    const userExist = await UserService.findUser(email)
    if (userExist) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.userExists)
    }
    let invitation
    if (invite) {
        invitation = await InvitationService.getInvitation(invite)
        if (!invitation) {
            res?.status(StatusCodes.NOT_FOUND)
            throw new Error(Strings.recordNotFound)
        }
        const currentTime = new Date()
        if (currentTime > invitation.expiresAt) {
            res?.status(StatusCodes.BAD_REQUEST)
            throw new Error(Strings.invitationExpired)
        }
        if (email !== invitation.inviteeEmail) {
            res?.status(StatusCodes.BAD_REQUEST)
            throw new Error(Strings.inviteeNotMatched)
        }
    }
    const salt = await bcrypt.genSalt(10)
    const hashPassword = await bcrypt.hash(password, salt)
    const user = await UserService.createUser({
        name,
        email,
        roles,
        password: hashPassword
    })
    const data = {
        _id: user.id,
        name: user.name,
        email: user.email,
        token: helpers.generateToken(user._id),
        role: user.roles
    }
    if (invite && user) {
        const team = await Team.findById(invitation.teamId)
        if (!team) {
            throw new Error(Strings.invitationInvalid)
        }
        if (team.members.includes(user.id)) {
            throw new Error(Strings.invitationAlreadyAccepted)
        }
        team?.members.push(user)
        await InvitationService.acceptInvitation(invitation.id)
        await TeamService.updateTeamMembers(team)
        res?.status(StatusCodes.CREATED).json(successResponse(data, Strings.userRegisteredInvitationAccepted))
    }
    else if (user) {
        res?.status(StatusCodes.CREATED).json(successResponse(data, Strings.userCreatedSuccessfully))
    }
})

/**
 * @desc Update user
 * @route PUT /api/users/:id
 * @access Public
 **/
const updateUser = asyncHandler(async (req, res) => {
    if (!mongoose?.Types.ObjectId.isValid(req?.params.id)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidUserId)
    }
    const user = await UserService.getUsers(req?.params.id)
    if (!user) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.userNotFound)
    }
    const updatedUser = await UserService.updateUsers(req?.params.id, req?.body)
    res
        ?.status(StatusCodes.OK)
        .json(successResponse(updatedUser, Strings.userUpdatedSuccessfully))
})

/**
 * @desc Delete user
 * @route DELETE /api/users/:id
 * @access Public
 **/
const deleteUser = asyncHandler(async (req, res) => {
    if (!mongoose?.Types.ObjectId.isValid(req?.params.id)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidUserId)
    }
    const user = await UserService.getUsers(req?.params.id)
    if (!user) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.userNotFound)
    }
    await user.deleteOne()
    res
        ?.status(StatusCodes.OK)
        .json(
            successResponse({ id: req?.params.id }, Strings.userDeletedSuccessfully)
        )
})

// const sendInvite = asyncHandler(async (req, res) => {
// validate request
// const { id, emailFrom, emailTo } = req.body;
// check if file exists
// const quiz = await Quiz.findById(id);
// if (!quiz) {
//   return res.status(StatusCodes.NOT_FOUND).json({ message: 'Quiz doesn't exist' });
// }
// create transporter

// });

/**
 * @desc search user
 * @route GET /api/users/search
 * @access Public
 **/
const searchUser = asyncHandler(async (req, res) => {
    const usersList = await UserService.searchUser(req?.query, req.user.email)
    res?.status(StatusCodes.OK).json(successResponse(usersList, Strings.userFetchSuccessfully))
})

// const getUser = asyncHandler(async (req, res) => {
//   if (!mongoose?.Types.ObjectId.isValid(req?.params.id)) {
//     res?.status(StatusCodes.BAD_REQUEST);
//     throw new Error(Strings.invalidUserId);
//   }
//   const user = await UserService.findUser(req?.params?.id);
//   if (!user) {
//     res?.status(StatusCodes.NOT_FOUND);
//     throw new Error(Strings.userNotFound);
//   }
//   res?.status(StatusCodes.OK).json(successResponse(quiz, Strings.userFetchSuccessfully));
// });

const addUser = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body
    const salt = await bcrypt.genSalt(10)
    const hashPassword = await bcrypt.hash(password, salt)
    const hr = await UserService.createUser({
        name,
        email,
        roles: 'HR',
        password: hashPassword
    })
    const link = `${process.env.FRONT_BASE_URL}/login`
    const templateData = {
        user: req.user.name,
        name,
        email,
        password,
        link
    }
    await sendEmail(
        req.user.email,
        hr.email,
        Strings.registerEmailSubject,
        registerationEmailTemplate(templateData)
    )
    const data = {
        _id: hr.id,
        name: hr.name,
        email: hr.email,
        token: helpers.generateToken(hr._id),
        role: hr.roles
    }
    res?.status(StatusCodes.CREATED).json(successResponse(data, Strings.userCreatedSuccessfully))
})

const Users = {
    getUserByEmail,
    getUser,
    loginUser,
    registerUser,
    updateUser,
    deleteUser,
    searchUser,
    addUser
}
module.exports = Users
