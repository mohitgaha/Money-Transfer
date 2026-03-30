const Queue = require('bull');
const { getRedisClient } = require('../config/redis');
const emailService = require('./emailService');
const logger = require('../utils/logger');

// Create queues
const emailQueue = new Queue('email', {
  redis: { url: process.env.REDIS_URL }
});

const notificationQueue = new Queue('notification', {
  redis: { url: process.env.REDIS_URL }
});

const reportQueue = new Queue('report', {
  redis: { url: process.env.REDIS_URL }
});

// Process email jobs
emailQueue.process(async (job) => {
  const { type, data } = job.data;
  
  try {
    switch (type) {
      case 'welcome':
        await emailService.sendWelcomeEmail(data.user);
        break;
      case 'otp':
        await emailService.sendOTPEmail(data.email, data.otp, data.purpose);
        break;
      case 'transfer':
        await emailService.sendTransferNotification(data.user, data.transaction);
        break;
      default:
        logger.warn(`Unknown email type: ${type}`);
    }
    
    return { success: true };
  } catch (error) {
    logger.error('Email job failed:', error);
    throw error;
  }
});

// Add job to queue
const addEmailJob = async (type, data) => {
  await emailQueue.add({ type, data }, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000
    }
  });
};

module.exports = {
  addEmailJob,
  emailQueue,
  notificationQueue,
  reportQueue
};