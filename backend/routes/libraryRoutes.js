const express = require('express')
const router = express.Router()
const {
    getQuestions,
    addQuestion,
    deleteQuestion,
    updateQuestion,
    evaluateQuiz,
    getQuestion,
    getAllQuestions,
    getCategoryQuestions
} = require('../controllers/libraryController')
const { protect, authorizeAdmin } = require('../middleware/auth')

router.get('/:quizId', getQuestions)
router.post('/', protect, authorizeAdmin, addQuestion)
router.delete('/:id', protect, authorizeAdmin, deleteQuestion)
router.put('/:id', protect, authorizeAdmin, updateQuestion)
router.post('/submit', protect, authorizeAdmin, evaluateQuiz)
router.get('/one/:id', protect, authorizeAdmin, getQuestion)
router.get('/all/allQuestions', protect, authorizeAdmin, getAllQuestions)
router.get('/allCategories/:categoryId', protect, authorizeAdmin, getCategoryQuestions)

module.exports = router
