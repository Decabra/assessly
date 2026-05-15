const express = require('express')
const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '../.env') })
require('colors')
const connectDB = require('./config/database.js')
const createServer = require('./utils/createServer')
const logger = require('./config/logger')
const socket = require('./utils/socket')
connectDB()
const port = process.env.PORT || 5000
const app = createServer()

if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../frontend/build')))
    app.get('*',
        (req, res) =>
            res.sendFile(path.resolve(__dirname, 'frontend', 'build', 'index')))
}
const server = app.listen(port, () => logger.info(`Server started at ${port}`))
socket.attach(server)
