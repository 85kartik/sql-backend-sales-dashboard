const express = require("express");
const { showDashboard } = require("../controllers/salesController");

const router = express.Router();

router.get("/", showDashboard);

module.exports = router;
