/**
 * Express Application Setup
 * Configure middleware, routes, and error handling
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const { errorMiddleware } = require('./utils/errorHandler');
const { getClientIP } = require('./utils/ipValidator');

const app = express();

/**
 * CORS Configuration
 * Allow requests from specified origins
 */
const corsOptions = {
  origin: (process.env.CORS_ORIGIN || 'http://localhost:3000').split(','),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400, // 24 hours
};

/**
 * Middleware Setup
 */

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// CORS
app.use(cors(corsOptions));

/**
 * Request Logging Middleware
 * Log all incoming requests with client IP
 */
app.use((req, res, next) => {
  const clientIP = getClientIP(req);
  console.log(
    `📨 ${req.method} ${req.path} | IP: ${clientIP} | Time: ${new Date().toISOString()}`
  );
  next();
});

/**
 * Health Check Endpoint
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

/**
 * API Routes
 */
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);

/**
 * 404 Handler
 */
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl,
  });
});

/**
 * Global Error Handling Middleware
 * Must be last middleware
 */
app.use(errorMiddleware);

module.exports = app;
