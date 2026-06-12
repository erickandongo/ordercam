const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('xxxxx')) {
    console.warn('MongoDB: URI not configured in .env — skipping connection');
    return;
  }

  try {
    await mongoose.connect(uri);
    console.log('MongoDB connected');
  } catch (err) {
    console.warn('MongoDB connection failed:', err.message);
  }
}

module.exports = connectDB;
