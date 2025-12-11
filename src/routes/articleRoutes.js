const express = require('express')
const router = express.Router()
const multer = require('multer')
const ArticleController = require('../controllers/articleController')
const articleController = new ArticleController()
const {createArticleValidation,allArticlesValidation,
       getArticleParamsValidation,updateArticleValidation} = require('../validations/articleValidation')
const validate = require('../middlewares/validate')
const userAuth = require('../middlewares/authMiddleware')
const upload = require('../middlewares/multer')
const authorizeRole=require('../middlewares/authorizeRole')

router.post('/createArticle',
    userAuth,
    upload.single('imageFile'), 
    authorizeRole(['user','admin']), 
    validate(createArticleValidation,"body"),
    articleController.createArticle )

router.get('/allArticles',
    userAuth,
    authorizeRole(['user','admin']),
    validate(allArticlesValidation,"query"),
    articleController.allArticles)

router.get('/Articles/:id',
    userAuth,
    authorizeRole(['user','admin']),
    validate(getArticleParamsValidation, "params"),
    articleController.getArticleById)

router.put(
  "/articles/:id",
  userAuth,
  upload.single("imageFile"),
  authorizeRole(["user", "admin"]),
  validate(updateArticleValidation, "body"),
  validate(getArticleParamsValidation, "params"),
  articleController.updateArticle)

  router.delete(
  "/articles/:id",
  userAuth,
  authorizeRole(["user", "admin"]),
  validate(getArticleParamsValidation, "params"),
  articleController.deleteArticle
);


module.exports=router