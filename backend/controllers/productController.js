const Product = require('../models/Product');
const PendingProduct = require('../models/PendingProduct');

// =========================================================================
// 🛒 1. CREATE PRODUCT (Regular users post items here -> Saves ONLY to PendingProduct)
// =========================================================================
exports.createProduct = async (req, res) => {
  try {
    const { title, description, price, image, category, location } = req.body;

    // Save it directly to the temporary moderation/holding collection
    const newProduct = new PendingProduct({
      title,
      description, // ◄ Captured cleanly from incoming stream payloads
      price,
      image,
      category,
      location,
      seller: req.user.id
    });

    await newProduct.save();
    res.status(201).json({ success: true, product: newProduct });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =========================================================================
// 🛍️ 2. GET LIVE PRODUCTS (Homepage pulls exclusively from approved collection)
// =========================================================================
exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find().populate('seller', 'name phone email');
    res.status(200).json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// =========================================================================
// ⏳ 3. GET PENDING PRODUCTS (Admin fetches all hidden listings)
// =========================================================================
exports.getPendingProducts = async (req, res) => {
  try {
    const pending = await PendingProduct.find().populate('seller', 'name phone').sort({ createdAt: -1 });
    res.status(200).json(pending);
  } catch (err) {
    res.status(500).json({ message: 'Fetch pending error', error: err.message });
  }
};

// =========================================================================
// 🟢 4. APPROVE PRODUCT (Moves item from PendingProduct to live official Product)
// =========================================================================
exports.approveProduct = async (req, res) => {
  try {
    const pendingItem = await PendingProduct.findById(req.params.id);
    if (!pendingItem) return res.status(404).json({ message: 'Pending listing not found' });

    // Save to official public collection
    const approvedProduct = new Product({
      title: pendingItem.title,
      description: pendingItem.description, // Passed forward cleanly onto live streams
      price: pendingItem.price,
      category: pendingItem.category,
      image: pendingItem.image,
      location: pendingItem.location,
      seller: pendingItem.seller,
      createdAt: pendingItem.createdAt
    });
    await approvedProduct.save();

    // Delete from temporary pending queue
    await PendingProduct.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'Listing approved and pushed live!' });
  } catch (err) {
    res.status(500).json({ message: 'Approval processing fault', error: err.message });
  }
};

// =========================================================================
// 🚫 5. REJECT PENDING PRODUCT
// =========================================================================
exports.deletePendingProduct = async (req, res) => {
  try {
    await PendingProduct.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Pending ad rejected and deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Rejection error', error: err.message });
  }
};

// =========================================================================
// 🔍 6. GET PRODUCT BY ID
// =========================================================================
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('seller', 'name phone email');
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// =========================================================================
// 📝 7. UPDATE PRODUCT (🍏 DUAL SYNCHRONIZATION PIPELINE FIX)
// =========================================================================
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, price, location, image, category } = req.body;

    // 🍏 THE CRITICAL FIX: Concurrently run updates on BOTH schemas 
    // so item descriptions apply whether it's currently pending or already approved!
    const [updatedLive, updatedPending] = await Promise.all([
      Product.findByIdAndUpdate(
        id, 
        { title, description, price, location, image, category }, 
        { new: true, runValidators: true }
      ),
      PendingProduct.findByIdAndUpdate(
        id, 
        { title, description, price, location, image, category }, 
        { new: true, runValidators: true }
      )
    ]);
    
    if (!updatedLive && !updatedPending) {
      return res.status(404).json({ message: 'Product records not found across database tables.' });
    }

    res.status(200).json({ 
      message: 'Product fields updated successfully!', 
      updatedProduct: updatedLive || updatedPending 
    });
  } catch (err) {
    res.status(500).json({ message: 'Update failed', error: err.message });
  }
};

// =========================================================================
// 🗑️ 8. DELETE LIVE PRODUCT
// =========================================================================
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedProduct = await Product.findByIdAndDelete(id);
    
    if (!deletedProduct) return res.status(404).json({ message: 'Product not found' });
    res.status(200).json({ message: 'Product deleted permanently' });
  } catch (err) {
    res.status(500).json({ message: 'Deletion failed', error: err.message });
  }
};

// =========================================================================
// 💼 9. GET CURRENT USER'S ADS (Live & Pending Marketplace items)
// =========================================================================
exports.getUserProducts = async (req, res) => {
  try {
    const userId = req.user.id;

    const [liveProducts, pendingProducts] = await Promise.all([
      Product.find({ seller: userId }),
      PendingProduct.find({ seller: userId })
    ]);

    return res.status(200).json({
      success: true,
      live: liveProducts,
      pending: pendingProducts
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};