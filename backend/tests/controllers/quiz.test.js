const mongoose = require('mongoose')
const supertest = require('supertest')
const createServer = require('../../utils/createServer')
const Quiz = require('../../models/quizModel')
const User = require('../../models/userModel')
const Strings = require('../../config/strings')
const app = createServer()
const { connectDB, dropDB, dropCollections } = require('../setuptestdb')
const baseURL = 'api/quiz'

describe('quiz', () => {
    beforeAll(async () => {
        await connectDB()
    })
    afterAll(async () => {
        await dropDB()
    })
    afterEach(async () => {
        await dropCollections()
    })

    describe('get quiz', () => {
        describe('given the quiz does exist', () => {
            const quizPayLoad = {
                name: 'test quiz 1',
                description: 'description for test quiz',
                categoryId: '63bd811c853047a5c2cf8fce',
                userId: '63b564a5c41fac87cc853ee2'
            }
            it('should return a 200', async () => {
                const quiz = await Quiz.create(quizPayLoad)
                const { body, status } = await supertest(app).get(
                    `/${baseURL}/${quiz.id}`
                )
                expect(status).toBe(200)
                expect(body.data._id).toBe(quiz.id)
                expect(body.message).toBe(Strings.quizFetchSuccessfully)
            })
        })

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

        describe("given the quiz doesn't exist", () => {
            it('should return a 404', async () => {
                const quizId = '63b8039bf8a9b640f9abdf09'
                const { body, status } = await supertest(app).get(
                    `/${baseURL}/${quizId}`
                )
                expect(status).toBe(404)
                expect(body.message).toBe(Strings.quizNotFound)
            })
        })
    })

    describe('get all quizzes', () => {
        describe('given quizzes are present', () => {
            const quizPayLoad = {
                userId: '63b564a5c41fac87cc853ee2',
                categoryId: '63bd813b853047a5c2cf93f8',
                totalQuestions: 20,
                name: 'new',
                description: 'new jrhkfg'
            }
            it('should return 200', async () => {
                await Quiz.create(quizPayLoad)
                const { body, status } = await supertest(app).get(`/${baseURL}/`)
                // .send(quiz);
                expect(status).toBe(200)
                expect(body.message).toBe(Strings.quizzesFetchSuccessfully)
            })
        })
        describe('given quizzes are not present', () => {
            it('should return 204', async () => {
                const { status } = await supertest(app).get(`/${baseURL}`)
                expect(status).toBe(204)
            })
        })
    })

    describe('delete quiz', () => {
        describe('given the quiz does exist', () => {
            const quizPayload = {
                name: 'test quiz 1',
                description: 'description for test quiz',
                categoryId: '63bd811c853047a5c2cf8fce',
                userId: '63b564a5c41fac87cc853ee2'
            }
            it('should return 200', async () => {
                const quiz = await Quiz.create(quizPayload)
                const { body, status } = await supertest(app)
                    .delete(`/${baseURL}/${quiz.id}`)
                    .send({ name: 'test quiz ' })
                expect(status).toBe(200)
                expect(body.message).toBe(Strings.quizDeletedSuccessfully)
            })
        })

        describe("'given the quiz id is invalid", () => {
            it('should return 401', async () => {
                const quizId = '21c'
                const { body, status } = await supertest(app).delete(
                    `/${baseURL}/${quizId}`
                )
                expect(status).toBe(401)
                expect(body.message).toBe(Strings.invalidQuizId)
            })
        })
        describe("given the quiz doesn't exist", () => {
            it('should return 404', async () => {
                const quizId = mongoose.Types.ObjectId().toString()
                const { body, status } = await supertest(app).delete(
                    `/${baseURL}/${quizId}`
                )
                expect(status).toBe(404)
                expect(body.message).toBe(Strings.quizNotFound)
            })
        })
    })

    describe('update quiz', () => {
        describe("'given the quiz id is invalid", () => {
            it('should return 401', async () => {
                const quizId = '432'
                const { body, status } = await supertest(app).put(
                    `/${baseURL}/${quizId}`
                )
                expect(status).toBe(401)
                expect(body.message).toBe(Strings.invalidQuizId)
            })
        })
        describe("given the quiz doesn't exist", () => {
            it('should return 404', async () => {
                const quizId = mongoose.Types.ObjectId().toString()
                const { body, status } = await supertest(app).put(
                    `/${baseURL}/${quizId}`
                )
                expect(status).toBe(404)
                expect(body.message).toBe(Strings.quizNotFound)
            })
        })
        describe('given the quiz does exist', () => {
            const quizPayload = {
                name: 'Tom',
                description: 'tomcfuyi',
                categoryId: '63bd811c853047a5c2cf8fce',
                userId: '63b564a5c41fac87cc853ee2'
            }
            it('should return 200', async () => {
                const quiz = await Quiz.create(quizPayload)
                const { body, status } = await supertest(app)
                    .put(`/${baseURL}/${quiz.id}`)
                    .send({ name: 'Jerry' })
                expect(status).toBe(200)
                expect(body.message).toBe(Strings.quizUpdatedSuccessfully)
            })
        })
    })

    describe('post quiz', () => {
        describe("'given the user id is invalid", () => {
            it('should return 401', async () => {
                const userId = '432'
                const { body, status } = await supertest(app).post(
                    `/${baseURL}/${userId}`
                )
                expect(status).toBe(401)
                expect(body.message).toBe(Strings.invalidUserId)
            })
        })

        describe("'given the category id is invalid", () => {
            const quizPayload = {
                name: 'Tom',
                description: 'tomcfuyi',
                categoryId: '63bd811c853047a5c2cf8fce',
                userId: '63b564a5c41fac87cc853ee2'
            }
            it('should return 401', async () => {
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}/${quizPayload.userId}`)
                    .send({ categoryId: '63bd811c853047a5c2' })
                expect(status).toBe(401)
                expect(body.message).toBe(Strings.invalidCategoryId)
            })
        })

        describe("given the quiz doesn't exist", () => {
            const quizPayload = {
                userId: '63c96d060cb884ed387136fa',
                name: 'quiz test',
                totalQuestions: 1,
                description: 'This is Quiz ',
                categoryId: '63bd811c853047a5c2cf8fce'
            }
            it('should return a 404', async () => {
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}/${quizPayload.userId}`)
                    .send(quizPayload)
                expect(status).toBe(401)
                expect(body.message).toBe(Strings.quizNotFound)
            })
        })

        describe('given the name or description or categoryId not present for quiz', () => {
            const quizPayload = {
                userId: '63c96d060cb884ed387136fa',
                name: 'quiz test',
                totalQuestions: 1,
                description: 'This is Quiz ',
                categoryId: '63bd811c853047a5c2cf8fce'
            }
            it('should return 401', async () => {
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}/${quizPayload.userId}`)
                    .send({
                        totalQuestions: 1,
                        description: 'This is Quiz ',
                        categoryId: '63bd811c853047a5c2cf8fce'
                    })
                expect(status).toBe(400)
                expect(body.message).toBe(Strings.quizNotFound)
            })
        })

        describe('given the new quiz created', () => {
            const userPayLoad = {
                name: 'Jack',
                email: 'jack@gmail.com'
            }
            const quizPayload = {
                name: 'quiz test',
                totalQuestions: 1,
                description: 'This is Quiz ',
                categoryId: '63bd811c853047a5c2cf8fce'
            }
            it('should return 201', async () => {
                const user = await User.create(userPayLoad)
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}/${user._id}`)
                    .send(quizPayload)
                expect(status).toBe(201)
                expect(body.message).toBe(Strings.quizCreatedSuccessfully)
            })
        })
    })
})
