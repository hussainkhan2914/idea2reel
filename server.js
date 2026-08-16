/**
 * idea2reel — Full-Stack Express Server with MongoDB Backend
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { connectDB, getDbStatus } = require('./config/db');

// Initialize Express App
const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static frontend files (index.html, script.js, style.css)
app.use(express.static(path.join(__dirname)));

// API Routes
const reelRoutes = require('./routes/reelRoutes');
const statRoutes = require('./routes/statRoutes');

app.use('/api/reels', reelRoutes);
app.use('/api/stats', statRoutes);

// Health Check & DB Status Endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'online',
        service: 'idea2reel AI Full-Stack Director Engine',
        timestamp: new Date().toISOString(),
        database: getDbStatus()
    });
});

// Fallback route for SPA / direct file serving
app.get('*', (req, res) => {
    // If request does not start with /api, serve index.html
    if (!req.path.startsWith('/api')) {
        return res.sendFile(path.join(__dirname, 'index.html'));
    }
    return res.status(404).json({
        success: false,
        message: `API endpoint ${req.originalUrl} not found`
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('[Server Error]', err.stack || err);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
        error: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
});

// Start HTTP Server
const server = app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════════════════════════╗
║               🎬 idea2reel AI Full-Stack Server                  ║
║══════════════════════════════════════════════════════════════════║
║  🚀 Local Server : http://localhost:${PORT}                       ║
║  📦 API Base     : http://localhost:${PORT}/api/reels             ║
║  📊 Stats API    : http://localhost:${PORT}/api/stats             ║
║  🩺 Health Check : http://localhost:${PORT}/api/health            ║
║  💾 Database     : ${process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/idea2reel'} 
╚══════════════════════════════════════════════════════════════════╝
  `);
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`\x1b[31m[Port Conflict]\x1b[0m Port ${PORT} is already in use by another instance.`);
        console.log(`\x1b[33m[Tip]\x1b[0m You can stop previous node processes or set PORT=5001 in your .env file.`);
    } else {
        console.error('[Server Error]', err);
    }
});

