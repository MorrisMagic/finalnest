const express = require("express");
const User = require("../models/User");
const Property = require("../models/Property");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

// Add to favorites
router.post("/:propertyId", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    const property = await Property.findById(req.params.propertyId);
    if (!property) {
      return res.status(404).json({ msg: "Property not found" });
    }

    // Check if already favorited
    if (user.favorites && user.favorites.includes(req.params.propertyId)) {
      return res.status(400).json({ msg: "Property already in favorites" });
    }

    // Add to favorites
    if (!user.favorites) {
      user.favorites = [];
    }
    user.favorites.push(req.params.propertyId);
    await user.save();

    res.json({ msg: "Property added to favorites", favorites: user.favorites });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Remove from favorites
router.delete("/:propertyId", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    if (!user.favorites || !user.favorites.includes(req.params.propertyId)) {
      return res.status(400).json({ msg: "Property not in favorites" });
    }

    user.favorites = user.favorites.filter(
      (id) => id.toString() !== req.params.propertyId
    );
    await user.save();

    res.json({ msg: "Property removed from favorites", favorites: user.favorites });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Get user's favorites
router.get("/", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate({
      path: 'favorites',
      populate: {
        path: 'host',
        select: 'firstName lastName'
      }
    });

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    // Filter out null values (in case a favorited property was deleted)
    const favorites = (user.favorites || []).filter(fav => fav !== null && fav.isApproved === true);

    res.json({ favorites });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Check if property is favorited
router.get("/check/:propertyId", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    const isFavorited = user.favorites && user.favorites.includes(req.params.propertyId);
    res.json({ isFavorited });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;

