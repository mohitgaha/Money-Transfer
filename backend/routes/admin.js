const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { AppError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

// Admin middleware
const isAdmin = async (req, res, next) => {
  const user = await User.findById(req.userId);
  if (user.role !== 'admin') {
    return next(new AppError('Admin access required', 403));
  }
  next();
};

router.use(auth, isAdmin);

// Get all users with pagination
router.get('/users', async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  
  const users = await User.find({})
    .select('-password')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });
  
  const total = await User.countDocuments();
  
  res.json({
    users,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

// Get user details
router.get('/users/:userId', async (req, res) => {
  const user = await User.findById(req.params.userId).select('-password');
  if (!user) {
    throw new AppError('User not found', 404);
  }
  res.json({ user });
});

// Update user balance (admin only)
router.post('/users/:userId/balance', async (req, res) => {
  const { amount, type, reason } = req.body;
  const user = await User.findById(req.params.userId);
  
  if (!user) {
    throw new AppError('User not found', 404);
  }
  
  const oldBalance = user.balance;
  
  if (type === 'add') {
    user.balance += amount;
  } else if (type === 'deduct') {
    if (user.balance < amount) {
      throw new AppError('Insufficient balance', 400);
    }
    user.balance -= amount;
  }
  
  await user.save();
  
  // Log admin action
  logger.info(`Admin ${req.userId} updated balance of ${user._id}: ${oldBalance} -> ${user.balance}`);
  
  res.json({
    message: 'Balance updated',
    user: {
      id: user._id,
      balance: user.balance
    }
  });
});

// Get system statistics
router.get('/stats', async (req, res) => {
  const totalUsers = await User.countDocuments();
  const totalTransactions = await Transaction.countDocuments();
  const totalVolume = await Transaction.aggregate([
    { $match: { status: 'completed' } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
  
  const recentTransactions = await Transaction.find()
    .populate('from', 'username')
    .populate('to', 'username')
    .sort({ createdAt: -1 })
    .limit(10);
  
  res.json({
    statistics: {
      totalUsers,
      totalTransactions,
      totalVolume: totalVolume[0]?.total || 0,
      averageBalance: await User.aggregate([
        { $group: { _id: null, avg: { $avg: '$balance' } } }
      ]).then(r => r[0]?.avg || 0)
    },
    recentTransactions
  });
});

module.exports = router;