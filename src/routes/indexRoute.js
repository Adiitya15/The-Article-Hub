const express = require('express');
const router = express.Router();


const authRoutes = require("./authRoute.js")
const articleRoutes = require("./articleRoutes.js");

router.use('/auth', authRoutes);

router.use('/article', articleRoutes);

module.exports = router;