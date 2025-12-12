const express = require("express");
const router = express.Router();
const sendPasswordResetEmail = require("../utils/sendPasswordResetEmail");

// Test email endpoint
router.get("/test", async (req, res) => {
  const testEmail = req.query.email || "test@example.com";
  const testToken = "test-token-12345";
  
  try {
    console.log(`\n🧪 Testing email to: ${testEmail}`);
    await sendPasswordResetEmail(testEmail, testToken);
    res.json({ 
      success: true, 
      message: "Email test completed. Check console for output.",
      resetLink: `${process.env.FRONT_URL || 'http://localhost:3000'}/reset-password/${testToken}`
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message,
      message: "Email test failed. Check console for details.",
      resetLink: `${process.env.FRONT_URL || 'http://localhost:3000'}/reset-password/${testToken}`
    });
  }
});

module.exports = router;

