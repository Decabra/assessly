const asyncHandler = require('express-async-handler')
const libraryService = require('../services/libraryServices')
const { successResponse } = require('../helpers/helpers')
const Strings = require('../config/strings')
const mongoose = require('mongoose')
const { StatusCodes } = require('http-status-codes')

/**
 * @desc Get Question array based on total questions in quiz
 * @route GET /api/library/quizId
 * @access Public
 **/
const getQuestions = asyncHandler(async (req, res) => {
    if (!mongoose?.Types.ObjectId.isValid(req.params.quizId)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidQuizId)
    }

    const questions = await libraryService.getLibrary(req?.params?.quizId)
    // if (questions) {
    //     libraryService.sendQuestionSocket(questions)
    // }

    if (!questions) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.questionNotFound)
    }
    else {
        res
            .status(StatusCodes.OK)
            .json(successResponse(questions, Strings.questionsFetchSuccessfully))
    }
})

/**
 * @desc Get all Questions
 * @route GET /api/library/all/allQuestions
 * @access Private
 **/
const getAllQuestions = asyncHandler(async (req, res) => {
    const questions = await libraryService.getAllQuestions()
    if (!questions) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.questionNotFound)
    }
    else {
        res
            .status(StatusCodes.OK)
            .json(successResponse(questions, Strings.questionsFetchSuccessfully))
    }
})

/**
 * @desc Get all Questions of specific category
 * @route GET /api/library/allCategories/:categoryId
 * @access Private
 **/
const getCategoryQuestions = asyncHandler(async (req, res) => {
    if (!mongoose?.Types.ObjectId.isValid(req.params.categoryId)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidCategoryId)
    }
    const questions = await libraryService.getAllCategoryQuestions(req.params.categoryId)
    if (!questions) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.questionNotFound)
    }
    else {
        res
            .status(StatusCodes.OK)
            .json(successResponse(questions, Strings.questionsFetchSuccessfully))
    }
})

/**
 * @desc Add Question
 * @route POST /api/library/add
 * @access Public
 **/
const addQuestion = asyncHandler(async (req, res) => {
    if (!req.user) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.userNotFound)
    }
    if (!req.body.statement || !req.body.category) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.AddEmptyFields)
    }
    if (
        !(
            req.body.difficulty === 'E' ||
            req.body.difficulty === 'M' ||
            req.body.difficulty === 'H'
        )
    ) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.defineQuestionDifficulty)
    }
    for (let i = 0; i < req.body.options.length; i++) {
        if (req.body.options[i].value == null || req.body.options[i].value === '') {
            res?.status(StatusCodes.BAD_REQUEST)
            throw new Error(Strings.optionValueRequired)
        }
    }

    const question = await libraryService.addLibrary(req?.body)
    if (question == null) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.categoryNotFound)
    }
    if (question) {
        res
            ?.status(StatusCodes.CREATED)
            .json(successResponse(question, Strings.questionCreatedSuccessfully))
    }
})

/**
 * @desc Delete Question
 * @route DELETE /api/library/:id
 * @access Public
 **/
const deleteQuestion = asyncHandler(async (req, res) => {
    if (!mongoose?.Types.ObjectId.isValid(req.params.id)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidQuestionId)
    }
    const question = await libraryService.deleteLibrary(req?.params?.id)
    if (!question) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.questionNotFound)
    }
    else {
        res
            ?.status(StatusCodes.OK)
            .json(successResponse(question, Strings.questionDeletedSuccessfully))
    }
})

/**
 * @desc Update Question
 * @route PUT /api/library/update/:id
 * @access Public
 **/
const updateQuestion = asyncHandler(async (req, res) => {
    if (!mongoose?.Types.ObjectId.isValid(req.params.id)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidQuestionId)
    }
    if (!req.body.statement || !req.body.category) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.AddEmptyFields)
    }
    if (
        !(
            req.body.difficulty === 'E' ||
            req.body.difficulty === 'M' ||
            req.body.difficulty === 'H'
        )
    ) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.defineQuestionDifficulty)
    }

    for (let i = 0; i < req.body.options.length; i++) {
        if (req.body.options[i].value == null || req.body.options[i].value === '') {
            res?.status(StatusCodes.BAD_REQUEST)
            throw new Error(Strings.optionValueRequired)
        }
    }

    const question = await libraryService.updateLibrary(
        req?.params?.id,
        req?.body
    )
    if (!question) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.questionNotFound)
    }
    if (await question.save()) {
        res
            ?.status(StatusCodes.OK)
            .json(successResponse(question, Strings.questionUpdatedSuccessfully))
    }
})

/**
 * @desc Get Array of question id with selected response
 * @route GET /api/library/evaluateQuiz
 * @access Public
 **/
const evaluateQuiz = asyncHandler(async (req, res) => {
    if (req.body.data.length === 0) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.noQuestionsToEvaluate)
    }
    const results = await libraryService.evaluateQuiz(req?.body)
    if (!results) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.cannotEvaluateQuiz)
    }

    res.status(StatusCodes.OK).json(successResponse(results, Strings.questionChecked))
})

// add csv to db
// const i = async () => {
//     await libraryService.insertData()
// }
// i()

/**
 * @desc Get one Question
 * @route GET /api/library/quizId
 * @access Public
 **/
const getQuestion = asyncHandler(async (req, res) => {
    if (!req.user) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.userNotFound)
    }
    if (!mongoose?.Types.ObjectId.isValid(req.params.id)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidQuestionId)
    }
    const question = await libraryService.getQuestionById(req?.params?.id)
    if (!question) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.questionNotFound)
    }
    else {
        res
            .status(StatusCodes.OK)
            .json(successResponse(question, Strings.questionFetchSuccessfully))
    }
})

const Questions = {
    getQuestions,
    addQuestion,
    deleteQuestion,
    updateQuestion,
    evaluateQuiz,
    getQuestion,
    getAllQuestions,
    getCategoryQuestions
}
module.exports = Questions
