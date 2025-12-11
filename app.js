const express = require('express')
require('dotenv').config()
const cookieParser = require('cookie-parser')
const path = require('path')
const cors = require('cors')
// DB Connection
const connectDB =require('./src/config/db')
// Routes Import
const authRouter = require('./src/routes/authRoute')
const articleRouter = require('./src/routes/articleRoutes')

const PORT = process.env.PORT

const app =express() 
app.use(express.json())
app.use(cookieParser())
app.use(cors());
app.use(express.urlencoded({extended:true}))
connectDB() 

app.use('/uploads', express.static(path.join(__dirname, 'src', 'uploads')));

app.get('/health' ,(req,res)=>{
    res.send('MERN Assignment API is running 🚀')
})


app.use('/api/auth',authRouter)
app.use('/api/article',articleRouter)


app.listen(PORT,()=>{
    console.log(`Server Running on port ${PORT}`)
})