/**
 * Reel Model Schema (Mongoose)
 * Represents an AI-generated reel blueprint, storyboard script, viral hooks & metrics.
 */
const mongoose = require('mongoose');

const viralHookSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true,
        trim: true
    },
    text: {
        type: String,
        required: true,
        trim: true
    },
    titleOverlay: {
        type: String,
        default: ''
    }
}, { _id: false });

const storyboardShotSchema = new mongoose.Schema({
    time: {
        type: String,
        default: '0:00 - 0:03'
    },
    tag: {
        type: String,
        default: 'Scene'
    },
    title: {
        type: String,
        required: true
    },
    camera: {
        type: String,
        default: 'Medium Shot'
    },
    action: {
        type: String,
        required: true
    },
    textOverlay: {
        type: String,
        default: ''
    },
    audioCue: {
        type: String,
        default: ''
    }
}, { _id: false });

const reelSchema = new mongoose.Schema({
    userPrompt: {
        type: String,
        required: [true, 'User prompt / idea is required'],
        trim: true
    },
    category: {
        type: String,
        enum: ['dance', 'gym', 'travel', 'fashion', 'comedy', 'food', 'tech', 'general'],
        default: 'dance',
        index: true
    },
    music: {
        type: String,
        default: 'Trending Beat'
    },
    theme: {
        type: String,
        default: 'Cinematic'
    },
    cover: {
        type: String,
        default: ''
    },
    duration: {
        type: String,
        default: '30s'
    },
    durationSec: {
        type: Number,
        default: 30
    },
    viralScore: {
        type: Number,
        default: 99,
        min: 0,
        max: 100
    },
    viralHooks: {
        type: [viralHookSchema],
        default: []
    },
    storyboardShots: {
        type: [storyboardShotSchema],
        default: []
    },
    caption: {
        type: String,
        default: ''
    },
    hashtags: {
        type: [String],
        default: []
    },
    likesCount: {
        type: Number,
        default: 0,
        min: 0,
        index: true
    },
    viewsCount: {
        type: Number,
        default: 0,
        min: 0
    },
    isPinned: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Text index for search across prompts, captions and hashtags
reelSchema.index({
    userPrompt: 'text',
    caption: 'text',
    hashtags: 'text'
});

// Compound index for sorting feeds efficiently
reelSchema.index({ createdAt: -1 });
reelSchema.index({ likesCount: -1, createdAt: -1 });

module.exports = mongoose.model('Reel', reelSchema);
