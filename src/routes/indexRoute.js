const express = require('express');
const router = express.Router();

const authRoutes = require("./authRoute.js")
const articleRoutes = require("./articleRoutes.js");
const userRoutes = require("./userRoutes.js")

router.use('/auth', authRoutes);

router.use('/article', articleRoutes);

router.use('/user',userRoutes)

module.exports = router;