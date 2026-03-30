const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const { getRedisClient } = require('../config/redis');

// General rate limiter
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP',
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict rate limiter for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // 5 attempts per 15 minutes
  message: 'Too many login attempts, please try again later',
  skipSuccessfulRequests: true,
});

// Transfer rate limiter
const transferLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 transfers per hour
  message: 'Transfer limit reached for this hour',
});

// OTP rate limiter
const otpLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3, // 3 OTP requests per hour
  message: 'Too many OTP requests',
});

module.exports = {
  generalLimiter,
  authLimiter,
  transferLimiter,
  otpLimiter
};