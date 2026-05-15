const mongoose = require('mongoose')
const Question = require('../../models/libraryModel')
const { connectDB, dropDB, dropCollections } = require('../setuptestdb')

describe('Library model', () => {
    const questionData = {
        statement: 'Which of the following is NOT a type of computer input device?',
        difficulty: 'M',
        options: [
            { value: 'Keyboard', status: false, id: '63beb5503f881c9892734b10' }
        ],
        category: '63bd811d853047a5c2cf8fde'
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

    it('create & save question successfully', async () => {
        const validQuestion = new Question(questionData)
        const savedQuestion = await validQuestion.save()
        expect(savedQuestion._id).toBeDefined()
        expect(savedQuestion.name).toBe(questionData.name)
    })

    it('insert question successfully, but the field not defined in schema should be undefined', async () => {
        const questionWithInvalidField = new Question({
            ...questionData,
            email: 'quiz@gmail.com'
        })
        const savedQuestionWithInvalidField = await questionWithInvalidField.save()
        expect(savedQuestionWithInvalidField._id).toBeDefined()
        expect(savedQuestionWithInvalidField.email).toBeUndefined()
    })

    it('create question without required field should failed', async () => {
        const questionWithoutRequiredField = new Question({
            statement:
        'Which of the following is NOT a type of computer input device?'
        })
        let err
        try {
            await questionWithoutRequiredField.save()
        } catch (error) {
            err = error
        }
        expect(err).toBeInstanceOf(mongoose.Error.ValidationError)
    // expect(err.errors.name).toBeDefined();
    })
})
