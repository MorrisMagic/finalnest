const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function adminMiddleware(req, res, next) {
  const token = req.cookies.token;
  
  if (!token) {
    return res.status(401).json({ msg: "Not authenticated" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(401).json({ msg: "User not found" });
    }
    
    if (user.role !== 'admin') {
      return res.status(403).json({ msg: "Access denied. Admin only." });
    }
    
    req.userId = decoded.id;
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ msg: "Invalid token" });
  }
}

module.exports = adminMiddleware;

