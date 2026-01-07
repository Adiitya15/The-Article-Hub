const express= require('express')
const router = express.Router()
const AuthController = require('../controllers/authController')
const validate = require('../middlewares/validate')
const { registerValidation,setupPasswordValidation,loginValidation,forgotPasswordValidation,resetPasswordValidation, paramsValidation} = require('../validations/authValidation')
const authorizeRole = require('../middlewares/authorizeRole')
const authController = new AuthController()

router.post('/register', validate(registerValidation), authController.register)
router.post('/setup-password/:token',validate(setupPasswordValidation), authController.setupPassword)
router.post('/forgot-password', validate(forgotPasswordValidation), authController.forgotPassword)
router.post('/reset-password/:token', validate(resetPasswordValidation), authController.resetPassword)
router.post('/login', validate(loginValidation), authController.login)
module.exports=router