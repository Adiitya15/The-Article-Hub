const User = require('../models/users');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/email');
const bcrypt = require('bcrypt')

class AuthService {

  async getUserByEmail (email) {
    return await User.findOne({email})
  }

  async getUserById (id) {
    return await User.findById(id)
  }
  async register({ firstName, lastName, email }) {
    // check if user exists
    const userExists = await this.getUserByEmail(email)
    console.log("userExists: >", userExists)
    if (userExists) {
        const error = new Error('User already registered')
        error.statusCode = 400
        throw new Error("User already registered", 400)
    }

    // create a user
    const newUser = await User.create({
      firstName,
      lastName,
      email,
      password: null
    })

    // create setup token
    
    const payload = {id:newUser._id}
    const secretKey=process.env.JWT_SECRET
    const token = jwt.sign(payload,secretKey,{expiresIn:'7d'})

    //setup link for password
    const setupLink = `${process.env.FRONTEND_URL}/setup-password/${token}`

    // send email
    await sendEmail({
      to: email,
      subject: 'Set Your Password',
      templateName: 'setPassword',
      data: { firstName, link: setupLink },
    })

    // service returns data, not res.json
    return {
      message: 'Registration successful. Please check your email to set your password.', token
    }
  }
  async setupPassword({ token, password }) {
    //token verification
    let decoded
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET)
    } catch (e) {
      const error = new Error('Invalid or expired token')
      error.statusCode = 400
      throw error
    }

    console.log("decode>>>",decoded)

    //Fetch user
    const user = await this.getUserById(decoded.id)
    if (!user) {
      const error = new Error('User not found')
      error.statusCode = 404
      throw error
    }

    //if password already set
    if (user.password) {
      const error = new Error('Password already set. Please log in or use "Forgot password".');
      error.statusCode = 400;
      throw error;
    }
    console.log(user)
    //Hash & save
    const hashed = await bcrypt.hash(password, 10)
    user.password = hashed
    await user.save()

    //Send confirmation email here

    return { message: 'Password set successfully. You can now log in.' };
  }

  // services/userService.js
// controllers/userController.js
// services/userService.js

  async login({email,password}){
    const user= await this.getUserByEmail(email)
    if(!user){
      const error = new Error('Invalid email or password')
      error.statusCode=404
      throw error
    }
    if (user.isDeleted) {
    const error = new Error("Account has been deleted");
    error.statusCode = 403;
    throw error;
    }
        if (user.status === 'inactive') {
      const error = new Error('Your account is inactive. Please contact support.');
      error.statusCode = 403;
      throw error;
    }

    if(!user.password){
      const error = new Error('Password not set. Please use the setup link from your email.')
      error.statusCode = 400
      throw error
    }
    const isMatch = await bcrypt.compare(password,user.password)
    if(!isMatch){
      const error = new Error('Invalid email or password')
      error.statusCode = 400
      throw error
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },   
      process.env.JWT_SECRET,
      { expiresIn: '24h'}
    )
    const response = {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      email:user.email
    }
    return {
      message: 'Login successful',
      token,                 
      user: response,
      expiresIn: 120        
    }
  }
  async forgotPassword({ email }) {
    const user = await this.getUserByEmail(email)
    
    if (!user) {
      return{sent:false}
    }

    const resetToken = jwt.sign(
      { id: user._id, purpose: 'resetPassword' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' } 
    )
    const resetLink = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`

    await sendEmail({
      to: email,
      subject: 'Reset Your Password',
      templateName: 'forgotPassword',
      data: { firstName: user.firstName, link: resetLink }
    })
    return{sent:true}

  }
  async resetPassword({ token, password }) {
    let decoded
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET)
    } catch (e) {
      const error = new Error('Invalid or expired token')
      error.statusCode = 400
      throw error
    }

    if (decoded.purpose !== 'resetPassword') {
      const error = new Error('Invalid token purpose')
      error.statusCode = 400
      throw error
    }

    const user = await this.getUserById(decoded.id)
    if (!user) {
      const error = new Error('User not found')
      error.statusCode = 404
      throw error
    }

    const hashed = await bcrypt.hash(password, 10)
    user.password = hashed
    await user.save()

    return { message: 'Password reset successful. You can now log in.' }
  }
}


module.exports =  AuthService;