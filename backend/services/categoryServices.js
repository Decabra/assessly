const Category = require('../models/categoryModel')

exports.getCategory = async function (id) {
    return Category.findById(id)
}

exports.updateCategory = async function (id, body) {
    const categories = await Category.find({ name: body?.name })
    if (
        categories.length === 0 ||
    (categories[0].id === id && categories.length === 1)
    ) {
        return Category.findByIdAndUpdate(id, body, {
            new: true
        })
    }
}

exports.deleteCategory = async function (id) {
    return Category.findByIdAndDelete(id)
}

exports.addCategory = async function (name) {
    if ((await Category.find({ name })).length === 0) {
        return await Category.create({ name })
    }
}

exports.getCategories = async function () {
    return Category.find()
}
