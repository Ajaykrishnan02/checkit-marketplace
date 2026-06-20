// INSIDE: backend/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

const protect = async (req, res, next) => {
  let token;

  // 1. Check if the Authorization header exists and starts with 'Bearer'
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Split "Bearer <token>" to grab just the token string
      token = req.headers.authorization.split(' ')[1];

      // 2. Decode and verify the token signature safely inside the execution block
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 3. Attach the decoded user payload parameters to the request object
      // We attach BOTH 'id' and '_id' so no controllers break down the line!
      req.user = { 
        id: decoded.id || decoded._id,
        _id: decoded.id || decoded._id 
      };

      return next(); // Pass control down to the update controller method
    } catch (error) {
      console.error("🔥 JWT Verification Error:", error.message);
      return res.status(401).json({ success: false, message: 'Not authorized, token verification failed' });
    }
  }

  // If no token was found in the headers at all
  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, session token missing' });
  }
};

// Export the middleware object properly
module.exports = { protect };