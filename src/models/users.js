const mongoose = require('mongoose')
const userSchema= new mongoose.Schema({
    firstName:{
        type:String,
        required:true
    },
    lastName:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        lowercase:true,
        trim:true
    },
    role:{
        type:String,
        enum:['user','admin'],
        default:'user'
    },
    password:{
        type:String
    },
    profileImage:{
        type:String,
        default:null
    },
},
    {timestamps:true}
)

const User = mongoose.model("User",userSchema)
module.exports=User