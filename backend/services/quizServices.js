const Quiz = require('../models/quizModel')
const Assessment = require('../models/assessmentModel')
const User = require('../models/userModel')
const libraryService = require('../services/libraryServices')
const Strings = require('../config/strings')
const { StatusCodes } = require('http-status-codes')
const helper = require('../helpers/helpers')
const { getIO } = require('../utils/socket')

exports.findQuiz = async function (id) {
    return await Quiz.findById(id)
}

exports.createQuiz = async function (id, body) {
    const user = await User.findOne({ _id: id })
    let totalPercentage = 0
    const categoryIds = new Set()
    for (let i = 0; i < body.categories.length - 1; i++) {
        const category = body.categories[i]
        if (categoryIds.has(category.categoryId)) {
            throw new Error(Strings.categoryAlreadyPresent(category.categoryId))
        }
        categoryIds.add(category.categoryId)
        totalPercentage += category.percentage
        category.numberOfQuestions = Math.round(category.percentage * body.totalQuestions / 100)
    }
    const remainingPercentage = 100 - totalPercentage
    const lastCategory = body.categories[body.categories.length - 1]
    if (categoryIds.has(lastCategory.categoryId)) {
        throw new Error(Strings.categoryAlreadyPresent(lastCategory.categoryId))
    }
    lastCategory.percentage = remainingPercentage
    lastCategory.numberOfQuestions = body.totalQuestions - body.categories.reduce((acc, curr) => acc + curr.numberOfQuestions, 0)
    body.categories = body.categories.filter((category, index, categories) => {
        return categories.findIndex(c => c.categoryId === category.categoryId) === index
    })
    if (user) {
        return await Quiz.create({
            userId: id,
            categories: body.categories,
            name: body.name,
            description: body.description,
            totalQuestions: body.totalQuestions,
            visibility: body.visibility
        })
    }
    else {
        return null
    }
}

exports.getQuizzes = async function () {
    return await Quiz.find({}).populate({
        path: 'categories.categoryId',
        select: 'name'
    }).populate({
        path: 'attempted_by.user',
        select: 'name'
    })
}

exports.getPublicQuizzes = async function () {
    return await Quiz.find({ visibility: 'public' })
}

exports.getHostQuizzes = async function (userId) {
    return await Quiz.find({ userId })
}

const addUserToAttempted = async function (quizId, userId, score) {
    const quiz = await Quiz.findById(quizId)
    const existingAttempt = quiz.attempted_by.find(attempt => attempt.user.equals(userId))
    if (existingAttempt) {
        existingAttempt.score = score
    }
    else {
        quiz.attempted_by.push({ user: userId, score })
    }
    await quiz.save()
    return quiz
}

exports.getAttemptedQuizzes = async function (userId) {
    return await Quiz.find({ 'attempted_by.user': userId })
        .select('name totalQuestions attempted_by.$')
}
exports.findQuizOfTournament = async function (tournamentQuiz) {
    return await Quiz.findById(tournamentQuiz)
}

exports.socketSetupAndCommunication = async (quiz, socketId, user) => {
    const io = getIO()
    const socket = io.sockets.sockets.get(socketId)

    let result = 0
    let totalScore = 0
    socket.on(`individualQuizSetup${socket.id}`, async (userData) => {
        const questions = await libraryService.getLibrary(quiz._id)
        if (!(io.sockets.adapter.rooms.get(userData._id))) {
            socket.on(`send_question${userData._id}${socket.id}`, async (data) => {
                if (data.step > 0) {
                    result = await helper.verifyAnswer(data)
                    totalScore = data.score + result
                }
                socket.emit(`question${userData._id}${socket.id}`, {
                    question: questions[data.step],
                    userId: data.user._id,
                    score: totalScore
                })
                // add what to do after quiz is finished here 👇🏻
                if (quiz.totalQuestions <= data.step) {
                    await addUserToAttempted(quiz._id, user._id, totalScore)
                }
            })
        }
    })
    return -100
}

exports.socketSetupAndCommunicationForEvaluation = async (quiz, socketId, user) => {
    const io = getIO()
    console.log('io', io)
    const socket = io.sockets.sockets.get(socketId)
    console.log('socketId: ', socketId)
    console.log('socket', socket)
    let result = 0
    let totalScore = 0
    const userAnswers = []

    socket.on(`individualQuizSetup${socket.id}`, async (userData) => {
        const questions = await libraryService.getLibrary(quiz._id)
        if (!io.sockets.adapter.rooms.get(userData._id)) {
            socket.on(`send_question${userData._id}${socket.id}`, async (data) => {
                if (data.step > 0) {
                    result = await helper.verifyAnswer(data)
                    totalScore = data.score + result
                    userAnswers.push({
                        questionId: questions[data.step - 1]._id,
                        answerChosen: data.answer
                    })
                }
                const question = questions[data.step]
                const correctAnswer = question.options.find(option => option.status).value

                socket.emit(`question${userData._id}${socket.id}`, {
                    question: {
                        ...question,
                        correctAnswer
                    },
                    userId: data.user._id,
                    score: totalScore
                })
                if (quiz.totalQuestions <= data.step) {
                    await addAssessment(quiz._id, user._id, totalScore, userAnswers)
                    // await addUserToAttempted(quiz._id, user._id, totalScore, userAnswers)
                }
            })
        }
    })
    return -100
}

const addAssessment = async function (quizId, userId, totalScore, userAnswers) {
    const assessmentEntry = {
        userId,
        quizId,
        attempts: [],
        totalScore
    }
    for (const userAnswer of userAnswers) {
        const question = userAnswer.question
        const userResponse = userAnswer.answerChosen
        const correctOption = question.options.find((option) => option.status).value
        const allOptions = question.options.map((option) => ({
            option: option.value,
            isCorrect: option.status
        }))

        assessmentEntry.attempts.push({
            question: question._id,
            userResponse,
            correctOption,
            allOptions
        })
    }
    await Assessment.create(assessmentEntry)
    return true
}

exports.markQuizAccepted = async (user, invite, res) => {
    const quiz = await Quiz.findOne({ _id: invite })
    if (!quiz) {
        res.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.quizNotFound)
    }
    const existingAttempt = quiz.attempted_by.find(
        (attempt) => attempt.user.toString() === user._id.toString()
    )
    if (existingAttempt) {
        throw new Error(Strings.quizAlreadyAttemped)
    }
    quiz.attempted_by.push({ user: user._id })
    return await quiz.save()
}

exports.getUserAttemptedAnswers = async (quiz, userId) => {
    const attemptedByUser = quiz.attempted_by.find((attempt) => attempt.user.equals(userId))
    if (!attemptedByUser) {
        throw new Error(Strings.userNotAttemptedQuiz)
    }
    const attemptedAnswers = attemptedByUser.questions.map((question) => question.answer)
    return attemptedAnswers
}

exports.getCorrectOptions = async (quiz) => {
    return await quiz.questions.map((question) => question.correctOption)
}

exports.getRightOptions = async (quiz) => {
    return await quiz.questions.map((question) => question.rightOption)
}

exports.findAssessment = async (quizId, userId) => {
    return await Assessment.findOne({
        quizId,
        userId
    }).populate('quizId', 'name description categories')
}
