const express = require('express')
const router = express.Router()
const Categories = require('../controllers/categoryController')

router.get('/', Categories.getCategories)
router.post('/', Categories.addCategory)
router.get('/:id', Categories.getCategory)
router.delete('/:id', Categories.deleteCategory)
router.put('/:id', Categories.updateCategory)

module.exports = router
