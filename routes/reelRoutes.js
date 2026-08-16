/**
 * Reel Routes
 * Maps REST endpoints to Reel controller actions
 */
const express = require('express');
const router = express.Router();
const reelController = require('../controllers/reelController');

// Save a new reel blueprint to database
router.post('/save', reelController.saveReel);

// Get all saved reels (with filtering, sorting, pagination, search)
router.get('/', reelController.getAllReels);

// Get a single reel by ID (and increment view count)
router.get('/:id', reelController.getReelById);

// Like a reel by ID
router.post('/:id/like', reelController.likeReel);

// Delete a reel by ID
router.delete('/:id', reelController.deleteReel);

module.exports = router;
