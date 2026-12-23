const express = require('express');
const router = express.Router();

// Import controller
const leadController = require('../../controllers/FetchNumber/leadController');

// Route: Fetch numbers from Google Sheet
router.get('/fetch-numbers', leadController.fetchNumbers);

// Aur future routes yahan add kar sakte ho
// router.post('/send-message', leadController.sendMessage);
// router.get('/status', leadController.getStatus);

module.exports = router;