const mongoose = require('mongoose')
const supertest = require('supertest')
const { faker } = require('@faker-js/faker')
const createServer = require('../../utils/createServer')
const Library = require('../../models/libraryModel')
const Quiz = require('../../models/quizModel')
const Category = require('../../models/categoryModel')
const app = createServer()
const { connectDB, dropDB, dropCollections } = require('../setuptestdb')
const baseURL = 'api/library'
const Strings = require('../../config/strings')

describe('library', () => {
    beforeAll(async () => {
        await connectDB()
    })
    afterAll(async () => {
        await dropDB()
    })
    afterEach(async () => {
        await dropCollections()
    })

    describe('get question', () => {
        describe('given the quiz id is invalid', () => {
            it('should return a 401', async () => {
                const quizId = '21c3'
                const { body, status } = await supertest(app).get(
                    `/${baseURL}/${quizId}`
                )

                expect(status).toBe(401)
                expect(body.message).toBe(Strings.invalidQuizId)
            })
        })

        describe("given the question doesn't exist", () => {
            it('should return a 404', async () => {
                const quizId = '63b8039bf8a9b640f9abdf09'
                const { body, status } = await supertest(app).get(
                    `/${baseURL}/${quizId}`
                )
                expect(status).toBe(404)
                expect(body.message).toBe(Strings.questionNotFound)
            })
        })

        describe('given the Total number of questions in quiz should be > 0', () => {
            it('should return a 404', async () => {
                const quizId = '63b8039bf8a9b640f9abdf09'
                const { body, status } = await supertest(app).get(
                    `/${baseURL}/${quizId}`
                )
                expect(status).toBe(404)
                expect(body.message).toBe(Strings.questionNotFound)
            })
        })

        describe('given questions are present', () => {
            const questionPayloadOne = {
                statement: 'what even ',
                marks: 80,
                difficulty: 'E',
                time: 57,
                options: [
                    { value: 'a', status: false },
                    { value: 'b', status: false },
                    { value: 'c', status: true },
                    { value: 'd', status: false }
                ],
                category: '63bd811c853047a5c2cf8fce'
            }
            const questionPayloadTwo = {
                statement: 'what even ',
                marks: 80,
                difficulty: 'M',
                time: 57,
                options: [
                    { value: 'a', status: false },
                    { value: 'b', status: false },
                    { value: 'c', status: true },
                    { value: 'd', status: false }
                ],
                category: '63bd811c853047a5c2cf8fce'
            }
            const questionPayloadThree = {
                statement: 'what even ',
                marks: 80,
                difficulty: 'H',
                time: 57,
                options: [
                    { value: 'a', status: false },
                    { value: 'b', status: false },
                    { value: 'c', status: true },
                    { value: 'd', status: false }
                ],
                category: '63bd811c853047a5c2cf8fce'
            }

            const quizPayLoad = {
                name: 'test quiz 1',
                description: 'description for test quiz',
                categoryId: '63bd811c853047a5c2cf8fce',
                userId: '63b564a5c41fac87cc853ee2',
                totalQuestions: 3
            }

            it('should return 200', async () => {
                Library.create(questionPayloadOne)
                Library.create(questionPayloadTwo)
                Library.create(questionPayloadThree)
                const quiz = await Quiz.create(quizPayLoad)

                const { body, status } = await supertest(app).get(
                    `/${baseURL}/${quiz._id}`
                )

                expect(status).toBe(200)
                expect(body.message).toBe(Strings.questionFetchSuccessfully)
            })
        })
    })

    describe('update question', () => {
        describe("'given the question id is invalid", () => {
            it('should return 401', async () => {
                const questionId = '21c'
                const { body, status } = await supertest(app).put(
                    `/${baseURL}/${questionId}`
                )
                expect(status).toBe(401)
                expect(body.message).toBe(Strings.invalidQuestionId)
            })
        })

        describe('given Required fields missing for question', () => {
            it('should return 400', async () => {
                const questionId = mongoose.Types.ObjectId().toString()
                const { body, status } = await supertest(app)
                    .put(`/${baseURL}/${questionId}`)
                    .send([])
                expect(status).toBe(400)
                expect(body.message).toBe(Strings.AddEmptyFields)
            })
        })
        describe('given the difficulty for question can be E H or M', () => {
            const questionPayLoad = {
                statement: 'test quiz 1',
                marks: 10,
                time: 10,
                category: '63bd811c853047a5c2cf8fce'
            }

            it('should return 400', async () => {
                const question = await Library.create(questionPayLoad)
                const { body, status } = await supertest(app)
                    .put(`/${baseURL}/${question._id}`)
                    .send(questionPayLoad)
                expect(status).toBe(400)
                expect(body.message).toBe(Strings.defineQuestionDifficulty)
            })
        })

        describe('given Question id exists but option value is undefined', () => {
            const questionPayLoad = {
                statement: 'What country has the highest life expectancy?',
                marks: 1,
                difficulty: 'H',
                time: 40,
                options: [
                    { value: 'China', status: false },
                    { value: 'UAE', status: false },
                    { value: 'ABC', status: true },
                    { value: 'Nepal', status: false }
                ],
                category: '63bd811c853047a5c2cf8fce'
            }
            const updateQuestionPayLoad = {
                statement: 'What country has the highest life expectancy?',
                marks: 1,
                difficulty: 'H',
                time: 40,
                options: [
                    { value: 'China', status: false },
                    { value: 'UAE', status: false },
                    { value: '', status: true },
                    { value: 'Nepal', status: false }
                ],
                category: '63bd811c853047a5c2cf8fce'
            }
            it('should return 400', async () => {
                const question = await Library.create(questionPayLoad)
                const { body, status } = await supertest(app)
                    .put(`/${baseURL}/${question._id}`)
                    .send(updateQuestionPayLoad)
                expect(status).toBe(400)
                expect(body.message).toBe(Strings.optionValueRequired)
            })
        })

        describe('given question is updated sucessfully', () => {
            const questionPayLoad = {
                statement: 'What country has the highest life expectancy?',
                marks: 1,
                difficulty: 'H',
                time: 40,
                options: [
                    { value: 'China', status: false },
                    { value: 'UAE', status: false },
                    { value: 'ABC', status: true },
                    { value: 'Nepal', status: false }
                ],
                category: '63bd811c853047a5c2cf8fce'
            }
            const getupdateQuestionPayLoad = (categoryID) => {
                const updateQuestionPayLoad = {
                    statement: 'What country has the highest life expectancy?',
                    marks: 1,
                    difficulty: 'H',
                    time: 40,
                    options: [
                        { value: 'China', status: false },
                        { value: 'UAE', status: false },
                        { value: '1344', status: true },
                        { value: 'Nepal', status: false }
                    ],
                    category: categoryID
                }
                return updateQuestionPayLoad
            }
            it('should return 400', async () => {
                const question = await Library.create(questionPayLoad)
                const category = await Category.create({ name: 'category Test' })
                const { body, status } = await supertest(app)
                    .put(`/${baseURL}/${question._id}`)
                    .send(getupdateQuestionPayLoad(category._id))
                expect(status).toBe(200)
                expect(body.message).toBe(Strings.questionUpdatedSuccessfully)
            })
        })

        describe('given question update fails', () => {
            const questionPayLoad = {
                statement: 'What country has the highest life expectancy?',
                marks: 1,
                difficulty: 'H',
                time: 40,
                options: [
                    { value: 'China', status: false },
                    { value: 'UAE', status: false },
                    { value: 'ABC', status: true },
                    { value: 'Nepal', status: false }
                ],
                category: '63bd811c853047a5c2cf8fce'
            }
            const updateQuestionPayLoad = {
                statement: 'What country has the highest life expectancy?',
                marks: 1,
                difficulty: 'H',
                time: 40,
                options: [
                    { value: 'China', status: false },
                    { value: 'UAE', status: false },
                    { value: '1344', status: true },
                    { value: 'Nepal', status: false }
                ],
                category: '63bd811c853047a5c2cf8fce'
            }

            it('should return 404', async () => {
                const question = await Library.create(questionPayLoad)
                const { body, status } = await supertest(app)
                    .put(`/${baseURL}/${question._id}`)
                    .send(updateQuestionPayLoad)
                expect(status).toBe(404)
                expect(body.message).toBe(Strings.questionNotFound)
            })
        })
    })

    describe('add question', () => {
        describe("given the question doesn't exists", () => {
            it('should return 400', async () => {
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}/`)
                    .send([])
                expect(status).toBe(400)
                expect(body.message).toBe(Strings.AddEmptyFields)
            })
        })

        describe("given the categoryId doesn't exists", () => {
            it('should return 400', async () => {
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}/`)
                    .send([{ statement: 'test quiz 1', marks: 10, time: 10 }])
                expect(status).toBe(400)
                expect(body.message).toBe('Forbidden parameter(s): 0')
            })
        })
        describe('given the difficulty for question can be E H or M', () => {
            const questionPayLoad = {
                statement: 'test quiz 1',
                marks: 10,
                time: 10,
                category: '63bd811c853047a5c2cf8fce'
            }

            it('should return 400', async () => {
                await Library.create(questionPayLoad)
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}/`)
                    .send(questionPayLoad)
                expect(status).toBe(400)
                expect(body.message).toBe(Strings.defineQuestionDifficulty)
            })
        })

        describe('given Question id exists but option value is undefined', () => {
            const questionPayLoad = {
                statement: 'What country has the highest life expectancy?',
                marks: 1,
                difficulty: 'H',
                time: 40,
                options: [
                    { value: 'China', status: false },
                    { value: 'USA', status: false },
                    { value: '', status: true },
                    { value: 'Nepal', status: false }
                ],
                category: '63bd811c853047a5c2cf8fce'
            }
            it('should return 400', async () => {
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}/`)
                    .send(questionPayLoad)
                expect(status).toBe(400)
                expect(body.message).toBe(Strings.optionValueRequired)
            })
        })

        describe('given questions are present and question is added sucessfully', () => {
            const questionPayload = (categoryId) => {
                const payload = {
                    statement: 'What country has the highest life expectancy?',
                    marks: 1,
                    difficulty: 'H',
                    time: 40,
                    options: [
                        { value: 'China', status: false },
                        { value: 'USA', status: false },
                        { value: 'Pakistan', status: true },
                        { value: 'Nepal', status: false }
                    ],
                    category: categoryId
                }
                return payload
            }
            it('should return 200', async () => {
                const category = await Category.create({ name: 'category Test' })
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}/`)
                    .send(questionPayload(category._id))
                expect(status).toBe(201)
                expect(body.message).toBe(Strings.questionCreatedSuccessfully)
            })
        })
    })

    describe('delete question', () => {
        describe('given the Question does exist and is deleted sucessfully', () => {
            const questionPayLoad = {
                statement: 'test quiz 1',
                marks: 10,
                time: 10,
                category: '63bd811c853047a5c2cf8fce'
            }
            it('should return 200', async () => {
                const question = await Library.create(questionPayLoad)
                const { body, status } = await supertest(app).delete(
                    `/${baseURL}/${question.id}`
                )
                expect(status).toBe(200)
                expect(body.message).toBe(Strings.questionDeletedSuccessfully)
            })
        })

        describe("'given the question id is invalid", () => {
            it('should return 401', async () => {
                const questionId = '21c'
                const { body, status } = await supertest(app).delete(
                    `/${baseURL}/${questionId}`
                )
                expect(status).toBe(401)
                expect(body.message).toBe(Strings.invalidQuestionId)
            })
        })
        describe("given the question doesn't exist", () => {
            it('should return 404', async () => {
                const questionId = mongoose.Types.ObjectId().toString()
                const { body, status } = await supertest(app).delete(
                    `/${baseURL}/${questionId}`
                )
                expect(status).toBe(404)
                expect(body.message).toBe(Strings.questionNotFound)
            })
        })
    })

    describe('evaluate Quiz ', () => {
        const getQuestionPayload = (difficultyLevel, categoryId) => {
            return {
                statement: faker.lorem.sentence(),
                marks: 1,
                difficulty: difficultyLevel,
                time: faker.random.numeric(2),
                options: [
                    { value: faker.lorem.word(), status: false },
                    { value: faker.lorem.word(), status: false },
                    { value: faker.lorem.word(), status: true },
                    { value: faker.lorem.word(), status: false }
                ],
                category: categoryId
            }
        }
        describe('given questions array is empty', () => {
            const payload = {
                data: []
            }
            it('should return 404', async () => {
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}/submit`)
                    .send(payload)
                expect(status).toBe(404)
                expect(body.message).toBe(Strings.noQuestionsToEvaluate)
            })
        })

        describe('given Id in inaccurate of Question ', () => {
            const payload = (questionOne, questionTwo, questionThree) => {
                return {
                    data: [
                        { value: questionOne.options[2]._id, question: questionOne._id },
                        { value: questionTwo.options[0]._id, question: questionTwo._id },
                        { value: '', question: questionThree._id }
                    ]
                }
            }
            it('should return 404', async () => {
                const category = await Category.create({ name: faker.lorem.word() })
                const questionOne = await Library.create(
                    getQuestionPayload('E', category._id)
                )
                const questionTwo = await Library.create(
                    getQuestionPayload('M', category._id)
                )
                const questionThree = await Library.create(
                    getQuestionPayload('H', category._id)
                )
                const deletedQuestion = await Library.findByIdAndDelete(
                    questionThree.id
                )
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}/submit`)
                    .send(payload(questionOne, questionTwo, deletedQuestion))
                expect(status).toBe(404)
                expect(body.message).toBe(Strings.cannotEvaluateQuiz)
            })
        })

        describe('given input is accurate and result is returned sucessfully', () => {
            const payload = (questionOne, questionTwo, questionThree) => {
                return {
                    data: [
                        { value: questionOne.options[2]._id, question: questionOne._id },
                        { value: questionTwo.options[0]._id, question: questionTwo._id },
                        { value: '', question: questionThree._id }
                    ]
                }
            }
            it('should return 200', async () => {
                const category = await Category.create({ name: faker.lorem.word() })
                const questionOne = await Library.create(
                    getQuestionPayload('E', category._id)
                )
                const questionTwo = await Library.create(
                    getQuestionPayload('M', category._id)
                )
                const questionThree = await Library.create(
                    getQuestionPayload('H', category._id)
                )

                const { body, status } = await supertest(app)
                    .post(`/${baseURL}/submit`)
                    .send(payload(questionOne, questionTwo, questionThree))
                expect(status).toBe(200)
                expect(body.message).toBe(Strings.questionChecked)
            })
        })
    })
})
