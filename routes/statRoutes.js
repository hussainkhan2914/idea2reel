/**
 * Analytics and Statistics Routes
 */
const express = require('express');
const router = express.Router();
const reelController = require('../controllers/reelController');

router.get('/', reelController.getStats);

module.exports = router;
