const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const mongoose = require('mongoose'); 

// 1. CRITICAL: Load environment configurations BEFORE importing any routes
dotenv.config();

// 2. Initialize your database connection
connectDB();

// 3. Import App Route Modules AFTER dotenv has loaded secrets
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');

const app = express();

// Global Pipeline Middlewares
app.use(cors());
app.use(express.json());

// API Endpoints Mapping
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

app.get('/', (req, res) => {
  res.send('SnapSell API Server Core is online...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🖥️ Express listening efficiently on port: ${PORT}`);
});
// TEMPORARY CLEANUP LINE: Add right after MongoDB connection wraps up
