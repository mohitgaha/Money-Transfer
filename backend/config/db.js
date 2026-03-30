const mongoose = require('mongoose');
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || "mongodb+srv://mohitgahatyari123_db_user:Mohit20@cluster0.btflis4.mongodb.net/todoapp?retryWrites=true&w=majority";
    console.log('📡 Connecting to MongoDB...');
    const conn = await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📚 Database Name: ${conn.connection.name}`);
    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });
    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected');
    });
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB Connection Failed:`, error.message);
    // Don't exit immediately, let the app handle it
    throw error;
  }
};
module.exports = connectDB;