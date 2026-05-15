const express = require('express')
const router = express.Router()
const {
    getRedisData,
    setRedisData
} = require('../controllers/redisController')
const { protect } = require('../middleware/auth')

router.post('/:key', protect, setRedisData)
router.get('/:key', protect, getRedisData)

module.exports = router
