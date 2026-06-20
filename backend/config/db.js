const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Bypasses local Windows IPv6 routing bugs by forcing standard IPv4 paths
      family: 4 
    });
    console.log(`🚀 Online MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Cloud Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;