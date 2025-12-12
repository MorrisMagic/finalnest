const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Property = require("../models/Property");
const adminMiddleware = require("../middleware/admin");

const router = express.Router();

// Initialize admin user (run once)
router.post("/init-admin", async (req, res) => {
  try {
    const adminEmail = "admin";
    const adminPassword = "admin";
    
    // Check if admin already exists
    let admin = await User.findOne({ email: adminEmail });
    
    if (admin) {
      // Update existing admin
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      admin.password = hashedPassword;
      admin.role = 'admin';
      admin.verified = true;
      await admin.save();
      return res.json({ msg: "Admin user updated successfully" });
    }
    
    // Create new admin
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    admin = await User.create({
      firstName: "Admin",
      lastName: "User",
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
      verified: true
    });
    
    res.json({ msg: "Admin user created successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Admin login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    // Auto-initialize admin if logging in with admin/admin
    if (email === "admin" && password === "admin") {
      let admin = await User.findOne({ email: "admin" });
      
      if (!admin) {
        // Create admin user if it doesn't exist
        const hashedPassword = await bcrypt.hash("admin", 10);
        admin = await User.create({
          firstName: "Admin",
          lastName: "User",
          email: "admin",
          password: hashedPassword,
          role: 'admin',
          verified: true
        });
      } else if (admin.role !== 'admin') {
        // Update existing user to admin if they're not already admin
        admin.role = 'admin';
        admin.verified = true;
        const hashedPassword = await bcrypt.hash("admin", 10);
        admin.password = hashedPassword;
        await admin.save();
      }
      
      // Verify password
      const isMatch = await bcrypt.compare(password, admin.password);
      if (!isMatch) {
        // Update password if it doesn't match (in case it was changed)
        const hashedPassword = await bcrypt.hash("admin", 10);
        admin.password = hashedPassword;
        await admin.save();
      }
      
      const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: "1d" });

      return res
        .cookie("token", token, { httpOnly: true })
        .json({ 
          user: { 
            id: admin._id, 
            firstName: admin.firstName, 
            lastName: admin.lastName, 
            email: admin.email,
            role: admin.role
          } 
        });
    }
    
    // Regular login flow for other users
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });
    
    if (user.role !== 'admin') {
      return res.status(403).json({ msg: "Access denied. Admin only." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" });

    res
      .cookie("token", token, { httpOnly: true })
      .json({ 
        user: { 
          id: user._id, 
          firstName: user.firstName, 
          lastName: user.lastName, 
          email: user.email,
          role: user.role
        } 
      });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Get pending properties (admin only)
router.get("/pending-properties", adminMiddleware, async (req, res) => {
  try {
    const properties = await Property.find({ isApproved: false })
      .populate('host', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json(properties);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Get all properties (admin only)
router.get("/all-properties", adminMiddleware, async (req, res) => {
  try {
    const properties = await Property.find()
      .populate('host', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json(properties);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Approve property (admin only)
router.put("/approve-property/:id", adminMiddleware, async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    
    if (!property) {
      return res.status(404).json({ msg: "Property not found" });
    }
    
    property.isApproved = true;
    await property.save();
    
    res.json({ msg: "Property approved successfully", property });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Reject property (admin only)
router.put("/reject-property/:id", adminMiddleware, async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    
    if (!property) {
      return res.status(404).json({ msg: "Property not found" });
    }
    
    // Option 1: Delete the property
    // await Property.findByIdAndDelete(req.params.id);
    
    // Option 2: Keep it but mark as rejected (we'll use isApproved: false)
    // Already false, but we can add a rejected flag if needed
    
    await Property.findByIdAndDelete(req.params.id);
    
    res.json({ msg: "Property rejected and deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Get admin info
router.get("/me", adminMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user) return res.status(404).json({ msg: "User not found" });
    res.json({ user }); 
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Get statistics
router.get("/statistics", adminMiddleware, async (req, res) => {
  try {
    const totalProperties = await Property.countDocuments();
    const approvedProperties = await Property.countDocuments({ isApproved: true });
    const pendingProperties = await Property.countDocuments({ isApproved: false });
    const totalUsers = await User.countDocuments({ role: 'user' });
    const verifiedUsers = await User.countDocuments({ role: 'user', verified: true });
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    
    // Properties by category
    const propertiesByCategory = await Property.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    // Properties by status
    const propertiesByStatus = {
      approved: approvedProperties,
      pending: pendingProperties,
      total: totalProperties
    };
    
    // Recent properties (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentProperties = await Property.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });
    
    // Recent users (last 7 days)
    const recentUsers = await User.countDocuments({
      createdAt: { $gte: sevenDaysAgo },
      role: 'user'
    });
    
    res.json({
      properties: {
        total: totalProperties,
        approved: approvedProperties,
        pending: pendingProperties,
        recent: recentProperties,
        byCategory: propertiesByCategory
      },
      users: {
        total: totalUsers,
        verified: verifiedUsers,
        admins: totalAdmins,
        recent: recentUsers
      },
      propertiesByStatus
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Get all users
router.get("/users", adminMiddleware, async (req, res) => {
  try {
    const users = await User.find()
      .select("-password -resetPasswordToken -resetPasswordExpires")
      .sort({ createdAt: -1 });
    
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Update user (verify/unverify, change role)
router.put("/users/:id", adminMiddleware, async (req, res) => {
  try {
    const { verified, role } = req.body;
    const updateData = {};
    
    if (verified !== undefined) updateData.verified = verified;
    if (role !== undefined) updateData.role = role;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true }
    ).select("-password -resetPasswordToken -resetPasswordExpires");
    
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }
    
    res.json({ msg: "User updated successfully", user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Delete user
router.delete("/users/:id", adminMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }
    
    // Prevent deleting admin users
    if (user.role === 'admin') {
      return res.status(400).json({ msg: "Cannot delete admin users" });
    }
    
    // Delete user's properties
    await Property.deleteMany({ host: req.params.id });
    
    // Delete user
    await User.findByIdAndDelete(req.params.id);
    
    res.json({ msg: "User deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;

