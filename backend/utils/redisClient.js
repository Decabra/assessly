const { createClient } = require('redis')
const redisConfig = require('../config/redis')
const Strings = require('../config/strings')
const logger = require('../config/logger')

const client = createClient({
    password: redisConfig.password,
    socket: {
        host: redisConfig.host,
        port: redisConfig.port
    }
})

client.connect()

client.on('connect', () => {
    console.log(Strings.redisConnected)
    logger.info(Strings.redisConnected)
})

client.on('error', (err) => {
    console.error(Strings.redisError, err)
    logger.info(Strings.redisError)
})
module.exports = client
