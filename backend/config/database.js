const mongoose = require('mongoose')
const connectDB = async () => {
    try {
        mongoose.set('strictQuery', false)
        const con = await mongoose?.connect(process.env.MONGO_URI)
        console.log(`Mongoose connected to ${con.connection.host}`.cyan.underline)
    }
    catch (e) {
        console.log(e)
        process.exit(1)
    }
}
module.exports = connectDB
