const mongoose = require('mongoose')
const supertest = require('supertest')
const createServer = require('../../utils/createServer')
const User = require('../../models/userModel')
const Strings = require('../../config/strings')
const { connectDB, dropDB, dropCollections } = require('../setuptestdb')
const baseURL = 'api/users'
const app = createServer()

describe('user', () => {
    beforeAll(async () => {
        await connectDB()
    })
    afterAll(async () => {
        await dropDB()
    })
    afterEach(async () => {
        await dropCollections()
    })
    describe('get user', () => {
        describe("given the user doesn't exist", () => {
            it('should return a 404', async () => {
                const userId = '63b8039bf8a9b640f9abdf09'
                const { body, status } = await supertest(app).get(
                    `/${baseURL}/${userId}`
                )
                expect(status).toBe(404)
                expect(body.message).toBe(Strings.userNotFound)
            })
        })
        describe('given the user does exist', () => {
            const userPayLoad = {
                name: 'John doe',
                email: 'john@gmail.com'
            }
            it('should return a 200', async () => {
                const user = await User.create(userPayLoad)
                const { body, status } = await supertest(app).get(
                    `/${baseURL}/${user.id}`
                )
                expect(status).toBe(200)
                expect(body.data._id).toBe(user.id)
            })
        })
        describe('given the user id is invalid', () => {
            it('should return a 401', async () => {
                const userId = '43f'
                const { body, status } = await supertest(app).get(
                    `/${baseURL}/${userId}`
                )
                expect(status).toBe(401)
                expect(body.message).toBe(Strings.invalidUserId)
            })
        })
    })
    describe('post user', () => {
        describe("given the user name and email doesn't exists", () => {
            it('should return 400', async () => {
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}`)
                    .send([])
                expect(status).toBe(400)
                expect(body.message).toBe('Please add name, email field(s)')
            })
        })
        describe('given the user already exists', () => {
            const userPayLoad = {
                name: 'Alex',
                email: 'alex@gmail.com'
            }
            it('should return 409', async () => {
                await User.create(userPayLoad)
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}`)
                    .send(userPayLoad)
                expect(status).toBe(409)
                expect(body.message).toBe('Duplicate key error')
            })
        })
        describe('given the new user registers', () => {
            const userPayLoad = {
                name: 'Jack',
                email: 'jack@gmail.com'
            }
            it('should return 201', async () => {
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}`)
                    .send(userPayLoad)
                expect(status).toBe(201)
                expect(body.message).toBe(Strings.userCreatedSuccessfully)
            })
        })
    })
    describe('update user', () => {
        describe("'given the user id is invalid", () => {
            it('should return 401', async () => {
                const userId = '432'
                const { body, status } = await supertest(app).put(
                    `/${baseURL}/${userId}`
                )
                expect(status).toBe(401)
                expect(body.message).toBe(Strings.invalidUserId)
            })
        })
        describe("given the user doesn't exist", () => {
            it('should return 404', async () => {
                const userId = mongoose.Types.ObjectId().toString()
                const { body, status } = await supertest(app).put(
                    `/${baseURL}/${userId}`
                )
                expect(status).toBe(404)
                expect(body.message).toBe(Strings.userNotFound)
            })
        })
        describe('given the user does exist', () => {
            const userPayload = {
                name: 'Tom',
                email: 'tome@gmail.com'
            }
            it('should return 200', async () => {
                const user = await User.create(userPayload)
                const { body, status } = await supertest(app)
                    .put(`/${baseURL}/${user.id}`)
                    .send({ name: 'Jerry' })
                expect(status).toBe(200)
                expect(body.message).toBe(Strings.userUpdatedSuccessfully)
            })
        })
    })
    describe('delete user', () => {
        describe("'given the user id is invalid", () => {
            it('should return 401', async () => {
                const userId = '432'
                const { body, status } = await supertest(app).delete(
                    `/${baseURL}/${userId}`
                )
                expect(status).toBe(401)
                expect(body.message).toBe(Strings.invalidUserId)
            })
        })
        describe("given the user doesn't exist", () => {
            it('should return 404', async () => {
                const userId = mongoose.Types.ObjectId().toString()
                const { body, status } = await supertest(app).delete(
                    `/${baseURL}/${userId}`
                )
                expect(status).toBe(404)
                expect(body.message).toBe(Strings.userNotFound)
            })
        })

        describe('given the user does exist', () => {
            const userPayload = {
                name: 'Kevin',
                email: 'kevin@gmail.com'
            }
            it('should return 200', async () => {
                const user = await User.create(userPayload)
                const { body, status } = await supertest(app)
                    .delete(`/${baseURL}/${user.id}`)
                    .send({ name: 'Mara' })
                expect(status).toBe(200)
                expect(body.message).toBe(Strings.userDeletedSuccessfully)
            })
        })
    })

    describe('search User', () => {
        describe('given $regex has to be a string', () => {
            it('should return 200', async () => {
                const { body, status } = await supertest(app).get('/api/users/search')
                expect(status).toBe(200)
                expect(body.message).toBe('$regex has to be a string')
            })
        })

    // describe('given the user found', () => {
    //   it('should return 200', async () => {
    //     let userPayLoad = {
    //       name: 'Alex',
    //       email: 'alex@gmail.com',
    //     };
    //     const { body, status } = await supertest(app)
    //       .get(`/api/users/search`)
    //       .send(userPayLoad);
    //     expect(status).toBe(200);
    //     expect(body.message).toBe('User fetch successfully');
    //   });
    // });
    })

    describe('get user by email', () => {
        describe("given the user doesn't exist", () => {
            it('should return a 404', async () => {
                const { body, status } = await supertest(app).post(`/${baseURL}/email`)
                expect(status).toBe(404)
                expect(body.message).toBe(Strings.userNotFound)
            })
        })
        describe('given the user does exist', () => {
            const userPayLoad = {
                name: 'John doe',
                email: 'john@gmail.com'
            }
            it('should return a 200', async () => {
                const user = await User.create(userPayLoad)
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}/email`)
                    .send({ email: 'john@gmail.com' })
                expect(status).toBe(200)
                expect(body.data.email).toBe(user.email)
                expect(body.message).toBe(Strings.userFetchSuccessfully)
            })
        })
    })
})
