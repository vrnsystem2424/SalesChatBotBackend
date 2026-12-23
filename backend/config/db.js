const mongoose = require('mongoose');
const dns = require('dns');
require('dotenv').config();

// Node ko Google DNS use karne do (querySrv ECONNREFUSED ka fix)
dns.setServers(['8.8.8.8', '8.8.4.4']);

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected!');
  } catch (err) {
    console.error('❌ MongoDB Error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;