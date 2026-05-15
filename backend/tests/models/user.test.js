const mongoose = require('mongoose')
const User = require('../../models/userModel')
const {
    connectDB,
    dropDB,
    dropCollections
} = require('../setuptestdb')

describe('User model', () => {
    const userData = {
        name: 'ali',
        email: 'ali@gmail.com'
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

    it('create & save user successfully', async () => {
        const validUser = new User(userData)
        const savedUser = await validUser.save()
        expect(savedUser._id).toBeDefined()
        expect(savedUser.email).toBe(userData.email)
    })

    it('insert user successfully, but the field not defined in schema should be undefined', async () => {
        const userWithInvalidField = new User({
            ...userData,
            nickname: 'Handsome TekLoon'
        })
        const savedUserWithInvalidField = await userWithInvalidField.save()
        expect(savedUserWithInvalidField._id).toBeDefined()
        expect(savedUserWithInvalidField.nickname).toBeUndefined()
    })

    it('create user without required field should failed', async () => {
        const userWithoutRequiredField = new User({ name: 'TekLoon' })
        let err
        try {
            await userWithoutRequiredField.save()
        } catch (error) {
            err = error
        }
        expect(err).toBeInstanceOf(mongoose?.Error.ValidationError)
        expect(err.errors.email).toBeDefined()
    })
})
