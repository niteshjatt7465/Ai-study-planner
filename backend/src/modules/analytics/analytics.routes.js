const express = require("express");
const authMiddleware = require("../../middleware/authMiddleware");
const { overview } = require("./analytics.controller");

const router = express.Router();

router.get("/overview", authMiddleware, overview);

module.exports = router;
