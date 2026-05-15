const mongoose = require('mongoose')
const Category = require('../../models/categoryModel')
const { connectDB, dropDB, dropCollections } = require('../setuptestdb')

describe('Category model', () => {
    const categoryData = {
        name: 'category 1'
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

    it('create & save category successfully', async () => {
        const validCategory = new Category(categoryData)
        const savedCategory = await validCategory.save()
        expect(savedCategory._id).toBeDefined()
        expect(savedCategory.name).toBe(categoryData.name)
    })

    it('insert category successfully, but the field not defined in schema should be undefined', async () => {
        const categoryWithInvalidField = new Category({
            ...categoryData,
            email: 'category@gmail.com'
        })
        const savedCategoryWithInvalidField = await categoryWithInvalidField.save()
        expect(savedCategoryWithInvalidField._id).toBeDefined()
        expect(savedCategoryWithInvalidField.email).toBeUndefined()
    })

    it('create category without required field should failed', async () => {
        const categoryWithoutRequiredField = new Category({})
        let err
        try {
            await categoryWithoutRequiredField.save()
        } catch (error) {
            err = error
        }
        expect(err).toBeInstanceOf(mongoose.Error.ValidationError)
    // expect(err.errors.name).toBeDefined();
    })
})
