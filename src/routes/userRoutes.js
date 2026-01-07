const express= require('express')
const router = express.Router()
const UserController = require('../controllers/userController')
const validate = require('../middlewares/validate')
const authMiddleware = require("../middlewares/authMiddleware");
const authorizeRole = require("../middlewares/authorizeRole");
const userAuth = require('../middlewares/authMiddleware')

const upload = require('../middlewares/multer')
const {updateUserValidation} = require('../validations/authValidation')

const userController = new UserController()
router.post("/create",authMiddleware,authorizeRole(["admin"]),userController.createUser)
router.get('/all',authMiddleware,authorizeRole(["admin"]),userController.getAllUsers);
router.put("/:id",authMiddleware,upload.single('profileImage'),validate(updateUserValidation),userController.updateUser)
router.delete("/:id",authMiddleware,userController.deleteUser);
router.get("/:id",authMiddleware,userController.getUserById);
router.patch('/status/:id', userAuth,authorizeRole(['admin']),userController.toggleUserStatus);


module.exports=router
