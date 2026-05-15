const mongoose = require('mongoose')
const supertest = require('supertest')
const createServer = require('../../utils/createServer')
const Strings = require('../../config/strings')
const Quiz = require('../../models/quizModel')
const { connectDB, dropDB, dropCollections } = require('../setuptestdb')
const Tournament = require('../../models/tournamentModel')
const app = createServer()
const baseURL = 'api/tournament'

describe('tournament', () => {
    beforeAll(async () => {
        await connectDB()
    })
    afterAll(async () => {
        await dropDB()
    })
    afterEach(async () => {
        await dropCollections()
    })

    describe('post tournament', () => {
        describe('given the quiz id is invalid', () => {
            it('should return 401', async () => {
                const quizId = '432'
                const { body, status } = await supertest(app).post(
                    `/${baseURL}/${quizId}`
                )
                expect(status).toBe(401)
                expect(body.message).toBe(Strings.invalidQuizId)
            })
        })

        describe("given the tournament doesn't exist", () => {
            const tournamentPayload = {
                quizId: '63c553bfdf917643fb827c86',
                participants: [
                    { userId: '63c78125d82674076380cc53' },
                    { userId: '63c7813bd82674076380cc56' }
                ]
            }
            it('should return 404', async () => {
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}/${tournamentPayload.quizId}`)
                    .send(tournamentPayload)
                expect(status).toBe(404)
                expect(body.message).toBe(Strings.tournamentNotFound)
            })
        })

        describe('given the new tournament created', () => {
            const quizPayLoad = {
                userId: '63b564a5c41fac87cc853ee2',
                name: 'test quiz 1',
                totalQuestions: 1,
                description: 'description for test quiz',
                categoryId: '63bd811c853047a5c2cf8fce'
            }
            const tournamentPayload = {
                participants: [
                    { userId: '63c78125d82674076380cc53' },
                    { userId: '63c7813bd82674076380cc56' }
                ]
            }
            it('should return 201', async () => {
                const quiz = await Quiz.create(quizPayLoad)
                // const tournament = Tournament.create(tournamentPayload);
                // const quizId = mongoose.Types.ObjectId().toString();
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}/${quiz._id}`)
                    .send(tournamentPayload)
                expect(status).toBe(201)
                expect(body.message).toBe(Strings.tournamentCreatedSuccessfully)
            })
        })
    })

    describe('delete tournament', () => {
        describe("'given the tournament id is invalid", () => {
            it('should return 401', async () => {
                const tournamentId = '432fgvy7654w3sedf65'
                const { body, status } = await supertest(app).delete(
                    `/${baseURL}/${tournamentId}`
                )
                expect(status).toBe(401)
                expect(body.message).toBe(Strings.invalidTournamentId)
            })
        })

        describe("given the tournament doesn't exist", () => {
            it('should return 404', async () => {
                const tournamentId = mongoose.Types.ObjectId().toString()
                const { body, status } = await supertest(app).delete(
                    `/${baseURL}/${tournamentId}`
                )
                expect(status).toBe(404)
                expect(body.message).toBe(Strings.tournamentNotFound)
            })
        })

        describe('given the tournament does exist', () => {
            const tournamentPayload = {
                quizId: '63c553bfdf917643fb827c86',
                participants: [
                    { userId: '63c78125d82674076380cc53' },
                    { userId: '63c7813bd82674076380cc56' }
                ]
            }
            it('should return 200', async () => {
                const tournament = await Tournament.create(tournamentPayload)
                const { body, status } = await supertest(app)
                    .delete(`/${baseURL}/${tournament.id}`)
                    .send({ quizId: '63c553bfdf917643fb827c86' })
                expect(status).toBe(200)
                expect(body.message).toBe(Strings.tournamentDeletedSuccessfully)
            })
        })
    })

    describe('get tournament', () => {
        describe("given the tournament doesn't exist", () => {
            it('should return a 404', async () => {
                const tournamentId = '63b8039bf8a9b640f9abdf09'
                const { body, status } = await supertest(app).get(
                    `/${baseURL}/${tournamentId}`
                )
                expect(status).toBe(404)
                expect(body.message).toBe(Strings.tournamentNotFound)
            })
        })
        describe('given the tournament does exist', () => {
            const tournamentPayload = {
                quizId: '63c553bfdf917643fb827c86',
                participants: [
                    { userId: '63c78125d82674076380cc53' },
                    { userId: '63c7813bd82674076380cc56' }
                ]
            }
            it('should return a 200', async () => {
                const tournament = await Tournament.create(tournamentPayload)
                const { body, status } = await supertest(app)
                    .get(`/${baseURL}/${tournament.id}`)
                    .send({ userId: '63c78125d82674076380cc53' })
                expect(status).toBe(200)
                expect(body.message).toBe(Strings.tournamentFetchSuccessfully)
            })
        })
        describe('given the tournament id is invalid', () => {
            it('should return a 401', async () => {
                const tournamentId = '43f'
                const { body, status } = await supertest(app).get(
                    `/${baseURL}/${tournamentId}`
                )
                expect(status).toBe(401)
                expect(body.message).toBe(Strings.invalidTournamentId)
            })
        })
    })

    describe('submit tournament', () => {
        describe('given the quiz id is invalid', () => {
            it('should return 401', async () => {
                const quizId = '432'
                const { body, status } = await supertest(app).post(
                    `/${baseURL}/${quizId}/submit`
                )
                expect(status).toBe(401)
                expect(body.message).toBe(Strings.invalidQuizId)
            })
        })

        describe('given the tounament id is invalid', () => {
            const tournamentPayload = {
                quizId: '63c553bfdf917643fb827c86',
                participants: [
                    { userId: '63c78125d82674076380cc53' },
                    { userId: '63c7813bd82674076380cc56' }
                ]
            }
            it('should return 401', async () => {
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}/${tournamentPayload.quizId}/submit`)
                    .send({ id: tournamentPayload._id })
                expect(status).toBe(401)
                expect(body.message).toBe(Strings.invalidTournamentId)
            })
        })
    })

    describe('get tournament result', () => {
        describe('given the tournament does exist', () => {
            const tournamentPayload = {
                quizId: '63c553bfdf917643fb827c86',
                participants: [
                    { userId: '63c78125d82674076380cc53' },
                    { userId: '63c7813bd82674076380cc56' }
                ]
            }
            it('should return a 200', async () => {
                const tournament = await Tournament.create(tournamentPayload)
                const { body, status } = await supertest(app).get(
                    `/${baseURL}/${tournament._id}/result`
                )
                expect(status).toBe(200)
                expect(body.message).toBe(Strings.resultsFetchSuccessfully)
            })
        })
        describe('given the tournament id is invalid', () => {
            it('should return a 401', async () => {
                const tournamentId = '43f'
                const { body, status } = await supertest(app).get(
                    `/${baseURL}/${tournamentId}/result`
                )
                expect(status).toBe(401)
                expect(body.message).toBe(Strings.invalidTournamentId)
            })
        })
    })
})
