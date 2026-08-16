/**
 * Database Connection Configuration (MongoDB / Mongoose)
 * Handles connection lifecycle, event listeners, and graceful resilience.
 */
const mongoose = require('mongoose');

let isDbConnected = false;

const connectDB = async () => {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/idea2reel';

    try {
        mongoose.set('strictQuery', false);

        const conn = await mongoose.connect(mongoURI, {
            serverSelectionTimeoutMS: 3500, // Timeout after 3.5s if local MongoDB is unreachable
        });

        isDbConnected = true;
        console.log(`\x1b[32m[MongoDB Connected]\x1b[0m Host: ${conn.connection.host} | Database: ${conn.connection.name}`);
        return conn;
    } catch (err) {
        isDbConnected = false;
        console.warn(`\x1b[33m[MongoDB Notice]\x1b[0m Could not connect to MongoDB at ${mongoURI} (${err.message}).`);
        console.warn(`\x1b[36m[Info]\x1b[0m idea2reel server will continue in resilient memory/hybrid mode. To persist in real MongoDB, start mongod or add your MongoDB Atlas URI to .env.`);
        return null;
    }
};

mongoose.connection.on('connected', () => {
    isDbConnected = true;
    console.log('\x1b[32m[MongoDB Status]\x1b[0m Connection active.');
});

mongoose.connection.on('error', (err) => {
    isDbConnected = false;
    console.error(`\x1b[31m[MongoDB Error]\x1b[0m ${err.message}`);
});

mongoose.connection.on('disconnected', () => {
    isDbConnected = false;
    console.log('\x1b[33m[MongoDB Status]\x1b[0m Disconnected.');
});

const getDbStatus = () => ({
    isConnected: isDbConnected || mongoose.connection.readyState === 1,
    readyState: mongoose.connection.readyState,
    host: mongoose.connection.host || 'local-memory-cache',
    name: mongoose.connection.name || 'idea2reel'
});

module.exports = { connectDB, getDbStatus };
