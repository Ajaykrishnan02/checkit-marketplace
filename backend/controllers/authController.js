const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Message = require('../models/Message');

// ==========================================
// 👤 1. USER AUTHENTICATION & MANAGEMENT
// ==========================================

// REGISTER NEW USER
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "An account with this email already exists." });
    }

    const newUser = new User({ name, email, password, phone, address });
    await newUser.save();
    return res.status(201).json({ success: true, message: "User profile created successfully!", user: newUser });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// LOGIN USER
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email })
      .populate('favorites')
      .populate('boughtItems') // Hydrates historic purchases list
      .populate({
        path: 'cart',
        populate: { path: 'seller', select: 'name phone email' }
      });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid email or password credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid email or password credentials.' });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    return res.status(200).json({ 
      success: true,
      token, 
      user: { 
        _id: user._id, 
        name: user.name, 
        email: user.email, 
        phone: user.phone, 
        address: user.address, 
        favorites: user.favorites, 
        cart: user.cart,
        boughtItems: user.boughtItems
      } 
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server authentication fault.' });
  }
};

// UPDATE USER PROFILE
exports.updateUserProfile = async (req, res) => {
  try {
    const { name, email, phone, password, address } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: "User account not found." });

    user.name = name || user.name;
    user.email = email || user.email;
    user.phone = phone || user.phone;
    if (address !== undefined) user.address = address;
    if (password) user.password = password;

    await user.save();
    const updatedUser = await User.findById(req.user.id)
      .populate('favorites')
      .populate('boughtItems')
      .populate({
        path: 'cart',
        populate: { path: 'seller', select: 'name phone email' }
      })
      .select('-password');
      
    return res.status(200).json({ success: true, message: "Profile updated successfully!", user: updatedUser });
  } catch (err) {
    return res.status(500).json({ success: false, message: "An error occurred while updating profile." });
  }
};

// ==========================================
// 🛍️ 2. MARKETPLACE ACTIONS (FAVORITES & CART)
// ==========================================

// TOGGLE FAVORITE
exports.toggleFavorite = async (req, res) => {
  try {
    const { productId } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const isFav = user.favorites.includes(productId);
    if (isFav) {
      user.favorites = user.favorites.filter(id => id.toString() !== productId);
    } else {
      user.favorites.push(productId);
    }

    await user.save();
    const updatedUser = await User.findById(req.user.id)
      .populate('favorites')
      .populate('boughtItems')
      .populate({
        path: 'cart',
        populate: { path: 'seller', select: 'name phone email' }
      })
      .select('-password');

    return res.status(200).json({ success: true, user: updatedUser });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ADD TO CART
exports.addToCart = async (req, res) => {
  try {
    const { productId } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    if (!user.cart.includes(productId)) {
      user.cart.push(productId);
      await user.save();
    }

    const updatedUser = await User.findById(req.user.id)
      .populate('favorites')
      .populate('boughtItems')
      .populate({
        path: 'cart',
        populate: { path: 'seller', select: 'name phone email' }
      })
      .select('-password');

    return res.status(200).json({ success: true, user: updatedUser });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// REMOVE FROM CART
exports.removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    user.cart = user.cart.filter(id => id.toString() !== productId);
    await user.save();

    const updatedUser = await User.findById(req.user.id)
      .populate('favorites')
      .populate('boughtItems')
      .populate({
        path: 'cart',
        populate: { path: 'seller', select: 'name phone email' }
      })
      .select('-password');

    return res.status(200).json({ success: true, user: updatedUser });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// CLEAR USER PROFILE CART (Archives products into boughtItems history before clearing)
exports.clearCart = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: "User profile document not found." });

    // Append item IDs from active cart list into history archives safely
    if (user.cart && user.cart.length > 0) {
      user.cart.forEach(productId => {
        if (!user.boughtItems.includes(productId)) {
          user.boughtItems.push(productId);
        }
      });
    }

    // Erase the active processing cart array
    user.cart = [];
    await user.save();

    const updatedUser = await User.findById(req.user.id)
      .populate('favorites')
      .populate('boughtItems')
      .populate({
        path: 'cart',
        populate: { path: 'seller', select: 'name phone email' }
      })
      .select('-password');

    return res.status(200).json({ success: true, message: "Order processed and moved to purchase history.", user: updatedUser });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ==========================================
// 🔒 3. SECURITY GATEWAYS (ADMIN)
// ==========================================

// ADMIN LOGIN
exports.loginAdmin = (req, res) => {
  const { adminId, password } = req.body;
  if (adminId === process.env.ADMIN_ID && password === process.env.ADMIN_PASSWORD) {
    res.status(200).json({ success: true, isAdminAuthenticated: true, token: 'admin-secure-master-token' });
  } else {
    res.status(401).json({ success: false, message: 'Invalid Admin Identification Credentials' });
  }
};

// ==========================================
// 💬 4. NEGOTIATION PORTALS (LIVE MESSAGING)
// ==========================================

// FETCH CONVERSATION LOGS BETWEEN BUYER AND SELLER FOR A PRODUCT
exports.getProductMessages = async (req, res) => {
  try {
    const { productId, sellerId } = req.params;
    const userId = req.user.id;

    const messages = await Message.find({
      productId,
      $or: [
        { senderId: userId, receiverId: sellerId },
        { senderId: sellerId, receiverId: userId }
      ]
    }).sort({ createdAt: 1 });

    return res.status(200).json({ success: true, messages });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// SEND A NEW CHAT MESSAGE
exports.sendProductMessage = async (req, res) => {
  try {
    const { productId, receiverId, text } = req.body;
    const senderId = req.user.id;

    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: "Cannot send empty message" });
    }

    // 1. Instantiates the basic record item inside MongoDB structures
    let newMessage = await Message.create({ 
      productId, 
      senderId, 
      receiverId, 
      text: text.trim() 
    });

    // 🍏 THE POPULATION FIX: Hydrates listing relational sub-keys instantly!
    // This stops newly generated message lines from crashing the layout mapping trees on frontend refresh triggers.
    newMessage = await newMessage.populate({
      path: 'productId',
      select: 'title image price'
    });

    return res.status(201).json({ success: true, message: newMessage });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// INBOX CONVERSATION AGGREGATOR (Groups unique active message threads by listing)
exports.getUserConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    const messages = await Message.find({
      $or: [{ senderId: userId }, { receiverId: userId }]
    })
    .populate('productId', 'title image price')
    .sort({ createdAt: -1 });

    const uniqueChats = [];
    const chatTrackingKeys = new Set();

    for (const msg of messages) {
      if (!msg.productId) continue; 

      const partnerId = msg.senderId.toString() === userId ? msg.receiverId.toString() : msg.senderId.toString();
      const uniqueKey = `${msg.productId._id}_${partnerId}`;

      if (!chatTrackingKeys.has(uniqueKey)) {
        chatTrackingKeys.add(uniqueKey);
        uniqueChats.push({
          message: msg,
          product: msg.productId,
          partnerId: partnerId
        });
      }
    }

    return res.status(200).json({ success: true, chats: uniqueChats });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};