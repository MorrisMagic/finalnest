const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/User");
const sendVerificationCode = require("../utils/sendEmail");
const sendPasswordResetEmail = require("../utils/sendPasswordResetEmail");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

// store verification codes in memory (you can use DB or Redis for production)
const verificationCodes = {};

// SIGNUP
router.post("/signup", async (req, res) => {
  const { firstName, lastName, email, password } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ msg: "Email already registered" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({ firstName, lastName, email, password: hashedPassword });

    // generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    verificationCodes[email] = { code, expires: Date.now() + 10 * 60 * 1000 };

    await sendVerificationCode(email, code);

    res.json({ msg: "Account created. Check your email for the code." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// VERIFY EMAIL
router.post("/verify", async (req, res) => {
  const { email, code } = req.body;
  const record = verificationCodes[email];

  if (!record) return res.status(400).json({ msg: "No verification code found" });
  if (record.expires < Date.now()) return res.status(400).json({ msg: "Code expired" });
  if (record.code !== code) return res.status(400).json({ msg: "Invalid code" });

  await User.updateOne({ email }, { verified: true });
  delete verificationCodes[email];

  res.json({ msg: "Email verified successfully" });
});

// LOGIN
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "User not found" });
    if (!user.verified) return res.status(400).json({ msg: "Email not verified" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: "Invalid password" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" });

    res
      .cookie("token", token, { httpOnly: true })
      .json({ user: { id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});


// LOGOUT
router.post("/logout", (req, res) => {
  res.clearCookie("token").json({ msg: "Logged out" });
});

// PROTECTED HOME
router.get("/home", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user) return res.status(404).json({ msg: "User not found" });
    res.json({ user }); 
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// FORGOT PASSWORD
router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;
  console.log(`\n🔐 Password reset requested for email: ${email}`);
  
  try {
    const user = await User.findOne({ email });
    
    // Don't reveal if email exists or not for security
    if (!user) {
      console.log(`⚠️  User not found for email: ${email}`);
      return res.json({ 
        msg: "If an account with that email exists, a password reset link has been sent." 
      });
    }
    
    console.log(`✅ User found: ${user.email}`);

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");
    
    // Set token expiration (1 hour)
    user.resetPasswordToken = resetPasswordToken;
    user.resetPasswordExpires = Date.now() + 60 * 60 * 1000; // 1 hour
    await user.save();

    // Generate reset link
    const resetLink = `${process.env.FRONT_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;
    
    // Send email with reset token (not hashed)
    try {
      await sendPasswordResetEmail(email, resetToken);
      console.log(`\n✅ Password reset requested for: ${email}`);
      console.log(`📧 Reset link: ${resetLink}\n`);
      
      res.json({ 
        msg: "If an account with that email exists, a password reset link has been sent.",
        resetLink: resetLink // Always return the link for easy testing
      });
    } catch (emailError) {
      // Don't clear token if email fails - user can still use the link
      console.error("❌ Email sending error:", emailError.message);
      console.log(`\n⚠️  Email failed, but reset link is still valid:`);
      console.log(`📧 Reset link: ${resetLink}\n`);
      
      // Always return the link even if email fails
      res.json({ 
        msg: "Password reset link generated. Check console or use the link below. Email may not have been sent.",
        resetLink: resetLink,
        emailError: emailError.message
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// RESET PASSWORD
router.post("/reset-password/:token", async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  try {
    if (!password || password.length < 6) {
      return res.status(400).json({ msg: "Password must be at least 6 characters" });
    }

    // Hash the token to compare with stored hash
    const resetPasswordToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ msg: "Invalid or expired reset token" });
    }

    // Update password
    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ msg: "Password has been reset successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
