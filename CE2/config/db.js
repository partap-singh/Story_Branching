const mongoose = require('mongoose');

let cachedPromise = null;

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (cachedPromise) {
        return cachedPromise;
    }

    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/story_branching';

    cachedPromise = mongoose
        .connect(mongoUri, { serverSelectionTimeoutMS: 8000 })
        .then((conn) => {
            console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
            return conn.connection;
        })
        .catch((error) => {
            cachedPromise = null;
            console.error(`❌ MongoDB Connection Error: ${error.message}`);
            if (error.message && error.message.includes('whitelist')) {
                console.warn('💡 FIX: Go to MongoDB Atlas → Network Access → Add IP Address → Add 0.0.0.0/0 for cloud deployments');
            } else {
                console.warn('⚠️  Verify your MONGO_URI in CE2/.env or deployment environment variables.');
            }
            if (process.env.NODE_ENV === 'production' && !process.env.VERCEL) {
                throw error;
            }
            return null;
        });

    return cachedPromise;
};

module.exports = connectDB;
