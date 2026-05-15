const mongoose = require('mongoose')
const { MongoMemoryServer } = require('mongodb-memory-server')
mongoose.set('strictQuery', false)

let mongo = null
const connectDB = async () => {
    mongo = await MongoMemoryServer.create()
    const uri = mongo.getUri()
    await mongoose.connect(uri, {
        useNewUrlParser: true,
        useUnifiedTopology: true
    })
}

const dropDB = async () => {
    await mongoose.connection.dropDatabase()
    await mongoose.connection.close()
    await mongo.stop()
}

const dropCollections = async () => {
    const collections = await mongoose.connection.db.collections()
    for (const collection of collections) {
        await collection.deleteMany()
    }
}

module.exports = { connectDB, dropDB, dropCollections }
