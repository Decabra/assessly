const express = require('express')
const router = express.Router()
const {
    getUserByEmail,
    getUser,
    registerUser,
    loginUser,
    updateUser,
    deleteUser,
    searchUser,
    addUser
} = require('../controllers/userController')
const { protect, authorizeAdmin } = require('../middleware/auth')

router.post('/email', getUserByEmail)
router.post('/user', protect, authorizeAdmin, addUser)
router.get('/search', protect, searchUser)
router.post('/login', loginUser)
router.get('/:id', getUser)
router.post('/', registerUser)
router.put('/:id', updateUser)
router.delete('/:id', deleteUser)

module.exports = router
