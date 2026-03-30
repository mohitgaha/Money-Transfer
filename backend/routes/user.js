const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Transaction = require("../models/Transaction");

const SECRET = process.env.JWT_SECRET || "mysecret123";

// Auth middleware
const auth = (req, res, next) => {
  try {
    const token = req.headers.authorization;
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }
    const decoded = jwt.verify(token, SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Invalid token" });
  }
};

// Get balance
router.get("/balance", auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("balance username");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({
      balance: user.balance,
      username: user.username
    });
  } catch (error) {
    console.error("Balance error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get user details
router.get("/details", auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ user });
  } catch (error) {
    console.error("User details error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Transfer money
router.post("/transfer", auth, async (req, res) => {
  const session = await User.startSession();
  session.startTransaction();

  try {
    const { to, amount, description } = req.body;
    
    if (!to || !amount || amount <= 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "Invalid transfer details" });
    }
    
    const sender = await User.findById(req.userId).session(session);
    const receiver = await User.findById(to).session(session);
    
    if (!sender || !receiver) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: "User not found" });
    }
    
    if (sender.balance < amount) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "Insufficient balance" });
    }
    
    if (sender._id.toString() === receiver._id.toString()) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "Cannot transfer to yourself" });
    }
    
    // Save balance before transfer
    const senderBalanceBefore = sender.balance;
    
    // Perform transfer
    await User.updateOne(
      { _id: sender._id },
      { $inc: { balance: -amount } },
      { session }
    );
    
    await User.updateOne(
      { _id: receiver._id },
      { $inc: { balance: amount } },
      { session }
    );
    
    // Save transaction
    await Transaction.create([{
      from: sender._id,
      to: receiver._id,
      amount: amount,
      status: 'completed',
      description: description || `Transfer to ${receiver.username}`,
      balanceBefore: senderBalanceBefore,
      balanceAfter: senderBalanceBefore - amount
    }], { session });
    
    await session.commitTransaction();
    session.endSession();
    
    res.json({
      message: "Transfer successful",
      newBalance: senderBalanceBefore - amount,
      amount: amount,
      to: receiver.username
    });
    
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Transfer error:", error);
    res.status(500).json({ message: "Server error during transfer" });
  }
});

// Get all users
router.get("/users", auth, async (req, res) => {
  try {
    const users = await User.find(
      { _id: { $ne: req.userId } },
      "username _id"
    ).limit(50);
    
    res.json({ users });
  } catch (error) {
    console.error("Fetch users error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;