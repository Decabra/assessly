const asyncHandler = require('express-async-handler')
const mongoose = require('mongoose')
const { successResponse } = require('../helpers/helpers')
const Strings = require('../config/strings')
const CategoryService = require('../services/categoryServices')
const { StatusCodes } = require('http-status-codes')

/**
 * @desc Get categories
 * @route GET /api/category
 * @access Public
 **/

const getCategories = asyncHandler(async (req, res) => {
    const category = await CategoryService.getCategories()
    if (category.length === 0) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.categoriesNotFound)
    }
    else {
        res
            ?.status(StatusCodes.OK)
            .json(successResponse(category, Strings.categoriesFetchSuccessfully))
    }
})

/**
 * @desc Add categories
 * @route POST /api/category/
 * @access Public
 **/
const addCategory = asyncHandler(async (req, res) => {
    if (!req.body.name) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.categoryNameRequired)
    }
    const category = await CategoryService.addCategory(req?.body?.name)
    if (!category) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.categoryPresent)
    }
    else {
        res
            ?.status(StatusCodes.CREATED)
            .json(successResponse(category, Strings.categoryCreatedSuccessfully))
    }
})

/**
 * @desc Get category
 * @route GET /api/category/:id
 * @access Public
 **/

const getCategory = asyncHandler(async (req, res) => {
    if (!mongoose?.Types.ObjectId.isValid(req.params.id)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidCategoryId)
    }
    const category = await CategoryService.getCategory(req?.params?.id)
    if (!category) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.categoryNotFound)
    }
    res
        ?.status(StatusCodes.OK)
        .json(successResponse(category, Strings.categoryFetchSuccessfully))
})

/**
 * @desc Delete category
 * @route DELETE /api/category/:id
 * @access Public
 **/
const deleteCategory = asyncHandler(async (req, res) => {
    if (!mongoose?.Types.ObjectId.isValid(req?.params?.id)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidCategoryId)
    }
    const category = await CategoryService.deleteCategory(req?.params?.id)
    if (!category) {
        res?.status(StatusCodes.NOT_FOUND)
        throw new Error(Strings.categoryNotFound)
    }
    else {
        res
            ?.status(StatusCodes.OK)
            .json(successResponse(category, Strings.categoryDeletedSuccessfully))
    }
})

/**
 * @desc Update categories
 * @route PUT /api/category/update/:id
 * @access Public
 **/

const updateCategory = asyncHandler(async (req, res) => {
    if (!mongoose?.Types.ObjectId.isValid(req.params.id)) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.invalidCategoryId)
    }
    if (!req.body.name) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.categoryNameRequired)
    }

    const updateCategory = await CategoryService.updateCategory(
        req?.params?.id,
        req?.body
    )
    if (!updateCategory) {
        res?.status(StatusCodes.BAD_REQUEST)
        throw new Error(Strings.categoryPresent)
    }
    else {
        res
            ?.status(StatusCodes.OK)
            .json(
                successResponse(updateCategory, Strings.categoryUpdatedSuccessfully)
            )
    }
})

const Categories = {
    getCategories,
    addCategory,
    getCategory,
    deleteCategory,
    updateCategory
}
module.exports = Categories
