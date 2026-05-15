const express = require('express')
const router = express.Router()
const {
    getAttemptedQuizzes,
    getPublicQuizzes,
    postQuiz,
    getQuiz,
    updateQuiz,
    getQuizzes,
    deleteQuiz,
    takeQuiz,
    sendQuiz,
    acceptQuiz,
    evaluateQuiz,
    viewQuiz
} = require('../controllers/quizController')
const { protect, authorizeAdmin, authorizeHR } = require('../middleware/auth')

router.post('/takeQuiz/:quizId', protect, takeQuiz)
router.get('/evaluateQuiz/all/:quizId', protect, evaluateQuiz)
router.post('/sendQuiz', protect, sendQuiz)
router.get('/acceptQuiz', protect, acceptQuiz)
router.get('/:id', protect, getQuiz)
router.get('/', protect, getQuizzes)
router.get('/public/quizzes', getPublicQuizzes)
router.post('/', protect, postQuiz)
router.put('/:id', protect, authorizeAdmin, updateQuiz)
router.delete('/:id', protect, authorizeAdmin, deleteQuiz)
router.get('/quizzes/attempted', protect, getAttemptedQuizzes)
router.get('/viewQuiz/:quizId', protect, authorizeHR, viewQuiz)

module.exports = router
