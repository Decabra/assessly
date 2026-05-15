const asyncHandler = require('express-async-handler')
const quizEmailTemplate = require('../templates/quizEmail')
const UserService = require('../services/usersServices')
const QuizService = require('../services/quizServices')
const { successResponse, sendEmail } = require('../helpers/helpers')
const Strings = require('../config/strings')
const { default: mongoose } = require('mongoose')
const { StatusCodes } = require('http-status-codes')

/**
 * @desc Get quiz
 * @route GET /api/quiz/:userId
 * @access Public
 **/
const postQuiz = asyncHandler(async (req, res) => {
    req.body.categories.forEach((category) => {
        if (!mongoose?.Types.ObjectId.isValid(category.categoryId)) {
            res?.status(StatusCodes.BAD_REQUEST)
            throw new Error(Strings.invalidCategoryId)
        }
    })
    let totalPercentage = 0
    const categoryIds = new Set()
    for (let i = 0; i < req.body.categories.length - 1; i++) {
        const category = req.body.categories[i]
        if (categoryIds.has(category.categoryId)) {
            res?.status(StatusCodes.BAD_REQUEST)
            throw new Error(Strings.categoryAlreadyPresent(category.categoryId))
        }
        categoryIds.add(category.categoryId)
        totalPercentage += category.percentage
        category.numberOfQuestions = Math.round(category.percentage * req.body.totalQuestions / 100)
    }
    const remainingPercentage = 100 - totalPercentage
    const lastCategory = req.body.categories[req.body.categories.length - 1]
    if (categoryIds.has(lastCategory.categoryId)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.categoryAlreadyPresent(lastCategory.categoryId))
    }
    lastCategory.percentage = remainingPercentage
    lastCategory.numberOfQuestions = req.body.totalQuestions - req.body.categories.reduce((acc, curr) => acc + curr.numberOfQuestions, 0)
    req.body.categories = req.body.categories.filter((category, index, categories) => {
        return categories.findIndex(c => c.categoryId === category.categoryId) === index
    })
    if (!req.body.name || !req.body.description || !req.body.categories) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.pleaseAddEmptyFields)
    }
    if (req.body.totalQuestions <= 3) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.minimumQuestions)
    }
    if (req.body.visibility !== 'public' && req.body.visibility !== 'private') {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.visibilityConstraint)
    }
    const quiz = await QuizService.createQuiz(req.user, req?.body)
    if (!quiz) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.quizNotFound)
    }
    res?.status(StatusCodes.CREATED).json(
        successResponse(
            {
                quizId: quiz._id,
                user: req.user.name,
                score: quiz.score,
                name: quiz.name,
                description: quiz.description,
                visibility: quiz.visibility,
                categories: quiz.categories,
                attempted_by: quiz.attempted_by
            },
            Strings.quizCreatedSuccessfully
        )
    )
})
/**
 * @desc Get all quizzes
 * @route GET /api/quiz
 * @access Public
 **/

const getQuizzes = asyncHandler(async (req, res) => {
    const quizzes = await QuizService.getQuizzes()
    if (quizzes.length === 0) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.quizNotFound)
    }
    else {
        res.status(StatusCodes.OK).json(successResponse(quizzes, Strings.quizzesFetchSuccessfully))
    }
})
/**
 * @desc Get all public quizzes
 * @route GET /api/quiz/public/quizzes
 * @access Public
 **/

const getPublicQuizzes = asyncHandler(async (req, res) => {
    const quizzes = await QuizService.getPublicQuizzes()
    if (quizzes.length === 0) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.quizNotFound)
    }
    else {
        res
            ?.status(StatusCodes.OK)
            .json(successResponse(quizzes, Strings.quizzesFetchSuccessfully))
    }
})

/**
 * @desc Get all quizzes attempted by the user
 * @route GET /api/quiz/user/attempted
 * @access Private
 **/

const getAttemptedQuizzes = asyncHandler(async (req, res) => {
    const userId = req.user._id.toString()
    const quizzes = await QuizService.getAttemptedQuizzes(userId)
    if (quizzes.length === 0) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.quizNotFound)
    }
    const highestScore = quizzes.reduce((maxScore, quiz) => {
        const userAttempt = quiz.attempted_by.find(
            (attempt) => attempt.user.toString() === userId
        )
        return userAttempt.score > maxScore ? userAttempt.score : maxScore
    }, 0)
    const lowestScore = quizzes.reduce((minScore, quiz) => {
        const userAttempt = quiz.attempted_by.find(
            (attempt) => attempt.user.toString() === userId
        )
        return userAttempt.score < minScore ? userAttempt.score : minScore
    }, Infinity)
    const numberOfQuizzes = quizzes.length
    const totalScore = quizzes.reduce((sum, quiz) => {
        const userAttempt = quiz.attempted_by.find(
            (attempt) => attempt.user.toString() === userId
        )
        return sum + userAttempt.score
    }, 0)
    const averageScore = totalScore / numberOfQuizzes
    const totalQuestions = quizzes.reduce(
        (total, quiz) => total + quiz.totalQuestions,
        0
    )
    const correctAnswers = quizzes.reduce((correct, quiz) => {
        const userAttempt = quiz.attempted_by.find(
            (attempt) => attempt.user.toString() === userId
        )
        return correct + userAttempt.score
    }, 0)
    const percentageCorrect = (correctAnswers / totalQuestions) * 100
    const totalMinutes = quizzes.reduce((minutes, quiz) => {
        return minutes + (quiz.totalQuestions)
    }, 0)
    res
        ?.status(StatusCodes.OK)
        .json(successResponse({
            quizzes,
            highestScore,
            lowestScore,
            attemptedQuizzes: numberOfQuizzes,
            averageScore,
            percentageCorrect,
            totalMinutes
        },
        Strings.quizzesFetchSuccessfully))
})

/**
 * @desc Get one quiz
 * @route GET /api/quiz/:id
 * @access Private
 **/

const getQuiz = asyncHandler(async (req, res) => {
    if (!mongoose?.Types.ObjectId.isValid(req.params.id)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidQuizId)
    }
    const quiz = await QuizService.findQuiz(req?.params?.id)
    if (!quiz) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.quizNotFound)
    }
    res?.status(StatusCodes.OK).json(successResponse(quiz, Strings.quizFetchSuccessfully))
})

/**
 * @desc Update quiz
 * @route PUT /api/quiz/:id
 * @access Private
 **/

const updateQuiz = asyncHandler(async (req, res) => {
    if (!mongoose?.Types.ObjectId.isValid(req.params.id)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidQuizId)
    }
    const quiz = await QuizService.findQuiz(req?.params?.id)
    if (!quiz) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.quizNotFound)
    }
    const updatedQuiz = await quiz.updateOne({ $set: req.body })
    res
        ?.status(StatusCodes.OK)
        .json(successResponse(updatedQuiz, Strings.quizUpdatedSuccessfully))
})

/**
 * @desc Delete quiz
 * @route DELETE /api/quiz/:id
 * @access Private
 **/

const deleteQuiz = asyncHandler(async (req, res) => {
    if (!mongoose?.Types.ObjectId.isValid(req.params.id)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidQuizId)
    }
    const quiz = await QuizService.findQuiz(req?.params?.id)
    if (!quiz) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.quizNotFound)
    }
    const deletedQuiz = await quiz.deleteOne()
    res
        ?.status(StatusCodes.OK)
        .json(successResponse(deletedQuiz, Strings.quizDeletedSuccessfully))
})

/**
 * @desc send quiz
 * @route Get /api/quiz/sendQuiz
 * @access Public
 **/
const sendQuiz = asyncHandler(async (req, res) => {
    if (!req.user) {
        return res.redirect('/login')
    }
    const { email } = req.body
    const quizId = req?.body?.quizId
    const quiz = await QuizService.findQuiz(quizId)
    if (!quiz) {
        res.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.quizNotFound)
    }
    const quizLink = `${process.env.FRONT_BASE_URL}/evaluateQuiz/all/${quizId}`
    const templateData = {
        user: req.user.name,
        quizName: quiz.name,
        link: quizLink
    }
    const invitation = await sendEmail(
        req.user.email,
        email,
        Strings.quizEmailSubject,
        quizEmailTemplate(templateData)
    )
    if (!invitation) {
        res.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.invitationNotFound)
    }
    res.status(StatusCodes.OK).json(successResponse(invitation, Strings.quizInvitationSentSuccessfully))
})

/**
 * @desc take quiz
 * @route Get /api/quiz/takeQuiz/:quizId
 * @access Private
 **/
const takeQuiz = asyncHandler(async (req, res) => {
    const quizId = req.params.quizId
    if (!mongoose?.Types.ObjectId.isValid(quizId)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidQuizId)
    }
    const quiz = await QuizService.findQuiz(quizId)
    if (!quiz) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.quizNotFound)
    }
    const user = req.user
    const socketId = req.body.socketId
    await QuizService.socketSetupAndCommunication(quiz, socketId, user)

    res.status(StatusCodes.OK).json(successResponse(quiz, Strings.quizAttemptedSuccessfully))
})

/**
 * @desc accept quiz
 * @route Get /api/quiz/acceptQuiz
 * @access Private
 **/
const acceptQuiz = asyncHandler(async (req, res) => {
    const { invite } = req.body
    const userId = req.user._id
    const user = await UserService.getUsers(userId)
    if (!user) {
        res.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.userNotFound)
    }
    const quiz = await QuizService.markQuizAccepted(user, invite, res)
    res.status(StatusCodes.OK).json(successResponse(quiz, Strings.quizInvitationSentSuccessfully))
})

/**
 * @desc evaluate quiz
 * @route Get /api/quiz/evaluateQuiz/all/:quizId
 * @access Private
 **/
const evaluateQuiz = asyncHandler(async (req, res) => {
    const quizId = req.params.quizId
    if (!mongoose?.Types.ObjectId.isValid(quizId)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidQuizId)
    }
    const quiz = await QuizService.findQuiz(quizId)
    if (!quiz) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.quizNotFound)
    }
    const user = req.user
    const socketId = req.body.socketId
    await QuizService.socketSetupAndCommunicationForEvaluation(quiz, socketId, user)
    res.status(StatusCodes.OK).json(successResponse(quiz, Strings.quizAttemptedSuccessfully))
})

/**
 * @desc view quiz
 * @route Get /api/quiz/viewQuiz
 * @access Private
 **/
const viewQuiz = asyncHandler(async (req, res) => {
    const quizId = req.params.quizId
    if (!mongoose?.Types.ObjectId.isValid(quizId)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidQuizId)
    }
    const user = req.user
    const assessment = await QuizService.findAssessment(quizId, user._id)
    if (!assessment) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.assessmentNotFound)
    }
    const assessmentDetails = {
        quizName: assessment.quizId.name,
        quizDescription: assessment.quizId.description,
        totalScore: assessment.totalScore,
        questions: assessment.attempts.map((attempt) => ({
            question: attempt.question.statement,
            attemptedAnswer: attempt.userResponse,
            correctOption: attempt.correctOption,
            allOptions: attempt.allOptions.map((option) => option.option)
        }))
    }

    res.status(StatusCodes.OK).json(successResponse(assessmentDetails, Strings.assessmentDetailsRetrieved))
})

const Quizzes = {
    getAttemptedQuizzes,
    getPublicQuizzes,
    postQuiz,
    getQuizzes,
    getQuiz,
    updateQuiz,
    deleteQuiz,
    takeQuiz,
    sendQuiz,
    acceptQuiz,
    evaluateQuiz,
    viewQuiz
}

module.exports = Quizzes
