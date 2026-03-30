const { getRedisClient } = require('../config/redis');
const logger = require('../utils/logger');

class CacheService {
  constructor() {
    this.redis = null;
    this.defaultTTL = 3600; // 1 hour
  }
  
  async init() {
    this.redis = await getRedisClient();
  }
  
  async get(key) {
    try {
      const data = await this.redis.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      logger.error('Cache get error:', error);
      return null;
    }
  }
  
  async set(key, value, ttl = this.defaultTTL) {
    try {
      await this.redis.set(key, JSON.stringify(value), {
        EX: ttl
      });
      return true;
    } catch (error) {
      logger.error('Cache set error:', error);
      return false;
    }
  }
  
  async del(key) {
    try {
      await this.redis.del(key);
      return true;
    } catch (error) {
      logger.error('Cache delete error:', error);
      return false;
    }
  }
  
  async getUserBalance(userId) {
    const key = `user:balance:${userId}`;
    return this.get(key);
  }
  
  async setUserBalance(userId, balance, ttl = 300) { // 5 minutes
    const key = `user:balance:${userId}`;
    return this.set(key, { balance, timestamp: Date.now() }, ttl);
  }
  
  async invalidateUserBalance(userId) {
    const key = `user:balance:${userId}`;
    return this.del(key);
  }
  
  async getSession(token) {
    const key = `session:${token}`;
    return this.get(key);
  }
  
  async setSession(token, sessionData, ttl = 604800) { // 7 days
    const key = `session:${token}`;
    return this.set(key, sessionData, ttl);
  }
  
  async invalidateSession(token) {
    const key = `session:${token}`;
    return this.del(key);
  }
}

module.exports = new CacheService();