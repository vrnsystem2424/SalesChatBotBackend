


const express = require("express");
const router = express.Router();
const webhookCtrl = require("../controllers/webhookController");

// GET - Meta webhook verification ke liye (ZAROORI HAI)
router.get("/webhook", webhookCtrl.handleWebhook);

// POST - Incoming messages ke liye
router.post("/webhook", webhookCtrl.handleWebhook);

module.exports = router;