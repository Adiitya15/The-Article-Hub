const mongoose = require('mongoose')

const connectDB = async()=>{
    try{
        await mongoose.connect(process.env.MONGO_URI)
        console.log('MONGO DB CONNECTED')
    }
    catch(error){
        console.error(error)
        process.exit(1)
    }
}

module.exports = connectDB