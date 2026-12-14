const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

// Load environment variables from CE2/.env when running locally
dotenv.config({ path: path.join(__dirname, '.env') });

// Initiate connection (cached across serverless invocations)
connectDB().catch((err) => {
    console.error('Initial DB connection warning:', err.message);
});

const app = express();

// Body Parser Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// CORS Middleware
app.use(cors());

// HTTP Request Logger in development
if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
}

// Ensure MongoDB connection is ready for API calls (serverless-safe)
app.use('/api', async (req, res, next) => {
    if (req.path === '/health') return next();
    try {
        await connectDB();
    } catch (err) {
        return res.status(503).json({
            success: false,
            message: 'Database connection unavailable. Please verify MONGO_URI.'
        });
    }
    next();
});

// Health check endpoint
app.get('/api/health', async (req, res) => {
    await connectDB().catch(() => null);
    res.status(200).json({
        success: true,
        message: 'Dynamic Story Engine API is running smoothly',
        database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString()
    });
});

// API Routes (MVC Routers)
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/stories', require('./routes/storyRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));

// Integrated React Frontend Static Serving (FE/dist) with CE1 fallback
const feDistPath = path.join(__dirname, '../FE/dist');
const ce1Path = path.join(__dirname, '../CE1');
const hasReactBuild = fs.existsSync(path.join(feDistPath, 'index.html'));

if (hasReactBuild) {
    app.use(express.static(feDistPath));
} else if (fs.existsSync(ce1Path)) {
    app.use(express.static(ce1Path));
}

// Fallback route for client-side SPA navigation
app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
        return res.status(404).json({
            success: false,
            message: `API endpoint '${req.originalUrl}' not found`
        });
    }

    if (hasReactBuild) {
        return res.sendFile(path.join(feDistPath, 'index.html'), next);
    }

    if (fs.existsSync(path.join(ce1Path, 'Landing.html'))) {
        return res.sendFile(path.join(ce1Path, 'Landing.html'), next);
    }

    return res.status(200).json({
        success: true,
        message: 'Story Branching CE2 API Server is running. Build FE with `npm run build --prefix FE` to serve the React app.'
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('Server Unhandled Error:', err);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error'
    });
});

if (require.main === module) {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`🚀 Story Engine Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
        console.log(`🌐 Application accessible at: http://localhost:${PORT}`);
    });
}

module.exports = app;
