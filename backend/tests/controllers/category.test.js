const mongoose = require('mongoose')
const supertest = require('supertest')
const createServer = require('../../utils/createServer')
const Category = require('../../models/categoryModel')
const app = createServer()
const Strings = require('../../config/strings')
const { getCategories } = require('../../controllers/categoryController')
// const Categories = require('../../controllers/categoryController');
const { connectDB, dropDB, dropCollections } = require('../setuptestdb')
const baseURL = 'api/category'

describe('category', () => {
    beforeAll(async () => {
        await connectDB()
    })
    afterAll(async () => {
        await dropDB()
    })
    afterEach(async () => {
        await dropCollections()
    })

    describe('get category', () => {
        describe('given the categoryId does exist', () => {
            const categoryPayLoad = {
                name: 'category 1'
            }
            it('should return a 200', async () => {
                const category = await Category.create(categoryPayLoad)
                const { body, status } = await supertest(app).get(
                    `/${baseURL}/${category.id}`
                )
                expect(status).toBe(200)
                expect(body.data._id).toBe(category.id)
                expect(body.message).toBe(Strings.categoryFetchSuccessfully)
            })
        })
        describe('given the category id is invalid', () => {
            it('should return a 401', async () => {
                const categoryId = '21c3'
                const { body, status } = await supertest(app).get(
                    `/${baseURL}/${categoryId}`
                )
                expect(status).toBe(401)
                expect(body.message).toBe(Strings.invalidCategoryId)
            })
        })
        describe("given the category doesn't exist", () => {
            it('should return a 404', async () => {
                const categoryId = '63b8039bf8a9b640f9abdf09'
                const { body, status } = await supertest(app).get(
                    `/${baseURL}/${categoryId}`
                )
                expect(status).toBe(404)
                expect(body.message).toBe(Strings.categoryNotFound)
            })
        })
    })

    describe('delete category', () => {
        describe('given the category does exist', () => {
            const categoryPayload = {
                name: 'category 1'
            }
            it('should return 200', async () => {
                const category = await Category.create(categoryPayload)
                const { body, status } = await supertest(app)
                    .delete(`/${baseURL}/${category.id}`)
                    .send({ name: 'test quiz ' })
                expect(status).toBe(200)
                expect(body.message).toBe(Strings.categoryDeletedSuccessfully)
            })
        })

        describe("'given the category id is invalid", () => {
            it('should return 401', async () => {
                const categoryId = '21c'
                const { body, status } = await supertest(app).delete(
                    `/${baseURL}/${categoryId}`
                )
                expect(status).toBe(401)
                expect(body.message).toBe(Strings.invalidCategoryId)
            })
        })
        describe("given the category doesn't exist", () => {
            it('should return 404', async () => {
                const categoryId = mongoose.Types.ObjectId().toString()
                const { body, status } = await supertest(app).delete(
                    `/${baseURL}/${categoryId}`
                )
                expect(status).toBe(404)
                expect(body.message).toBe(Strings.categoryNotFound)
            })
        })
    })

    describe('update category', () => {
        describe("'given the category id is invalid", () => {
            it('should return 401', async () => {
                const categoryId = '432'
                const { body, status } = await supertest(app).put(
                    `/${baseURL}/${categoryId}`
                )
                expect(status).toBe(401)
                expect(body.message).toBe(Strings.invalidCategoryId)
            })
        })

        describe('given the category already exists', () => {
            const categoryPayLoad = {
                name: 'random'
            }
            it('should return 400', async () => {
                const categoryId = mongoose.Types.ObjectId().toString()
                await Category.create(categoryPayLoad)
                const { body, status } = await supertest(app)
                    .put(`/${baseURL}/${categoryId}`)
                    .send(categoryPayLoad)
                expect(status).toBe(400)
                expect(body.message).toBe(Strings.categoryPresent)
            })
        })

        describe("'given the category name is not present", () => {
            const categoryPayload = { name: 'foo' }
            it('should return 400', async () => {
                const category = await Category.create(categoryPayload)
                const { body, status } = await supertest(app)
                    .put(`/${baseURL}/${category.id}`)
                    .send({})
                expect(status).toBe(400)
                expect(body.message).toBe(Strings.categoryNameRequired)
            })
        })

        describe('given the category does exist', () => {
            const categoryPayload = {
                name: 'Tom'
            }
            it('should return 200', async () => {
                const category = await Category.create(categoryPayload)
                const { body, status } = await supertest(app)
                    .put(`/${baseURL}/${category.id}`)
                    .send({ name: 'Jerry' })
                expect(status).toBe(200)
                expect(body.message).toBe(Strings.categoryUpdatedSuccessfully)
            })
        })
    })

    describe('add category', () => {
        describe('given name is required for the category', () => {
            it('should return 400', async () => {
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}`)
                    .send([])
                expect(status).toBe(400)
                expect(body.message).toBe(Strings.categoryNameRequired)
            })
        })
        describe('given the category already exists', () => {
            const categoryPayLoad = {
                name: 'random'
            }
            it('should return 400', async () => {
                await Category.create(categoryPayLoad)
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}`)
                    .send(categoryPayLoad)
                expect(status).toBe(400)
                expect(body.message).toBe(Strings.categoryPresent)
            })
        })
        describe('given the new category is added', () => {
            const categoryPayLoad = {
                name: 'Jack'
            }
            it('should return 201', async () => {
                const { body, status } = await supertest(app)
                    .post(`/${baseURL}`)
                    .send(categoryPayLoad)
                expect(status).toBe(201)
                expect(body.message).toBe(Strings.categoryCreatedSuccessfully)
            })
        })
    })

    describe('get all categories', () => {
        test('GET api/category should return all categories with status 200', async () => {
            const categories = [
                { id: 1, name: 'category1' }
                // { id: 2, name: 'category2' },
            ]
            const category = await Category.create(categories)
            jest.spyOn(global, 'fetch').mockResolvedValue({
                json: () => Promise.resolve(category),
                status: 200
            })
            // const response = await getCategories()
            // expect(response).toEqual(category);
            expect(global.fetch).toHaveBeenCalledWith('api/category')
        })

        test('GET api/category should throw an error when no category is present in the database', async () => {
            jest
                .spyOn(global, 'fetch')
                .mockImplementationOnce(() =>
                    Promise.resolve({ json: () => Promise.resolve(null) })
                )
            try {
                await getCategories()
            } catch (error) {
                expect(error.message).toBe(Strings.categoriesNotFound)
            }
        })
    })
})
