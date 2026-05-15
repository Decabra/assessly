const mongoose = require('mongoose')
const Quiz = require('../../models/quizModel')
const { connectDB, dropDB, dropCollections } = require('../setuptestdb')

describe('Quiz model', () => {
    const quizData = {
        name: 'quiz 1',
        description: 'easy quiz for beginners',
        userId: '63b564a5c41fac87cc853ee2',
        categoryId: '63bd813b853047a5c2cf93f8'
    }

    beforeAll(async () => {
        await connectDB()
    })

    afterEach(async () => {
        await dropCollections()
    })

    afterAll(async () => {
        await dropDB()
    })

    it('create & save quiz successfully', async () => {
        const validQuiz = new Quiz(quizData)
        const savedQuiz = await validQuiz.save()
        expect(savedQuiz._id).toBeDefined()
        expect(savedQuiz.name).toBe(quizData.name)
    })

    it('insert quiz successfully, but the field not defined in schema should be undefined', async () => {
        const quizWithInvalidField = new Quiz({
            ...quizData,
            email: 'quiz@gmail.com'
        })
        const savedQuizWithInvalidField = await quizWithInvalidField.save()
        expect(savedQuizWithInvalidField._id).toBeDefined()
        expect(savedQuizWithInvalidField.email).toBeUndefined()
    })

    it('create quiz without required field should failed', async () => {
        const quizWithoutRequiredField = new Quiz({ name: 'quiz' })
        let err
        try {
            await quizWithoutRequiredField.save()
        } catch (error) {
            err = error
        }
        expect(err).toBeInstanceOf(mongoose.Error.ValidationError)
    // expect(err.errors.name).toBeDefined();
    })
})
