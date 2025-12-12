const nodemailer = require("nodemailer");

const sendPasswordResetEmail = async (email, resetToken) => {
  const resetUrl = `${process.env.FRONT_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;

  // If email credentials are not configured, log to console for development
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log("\n==========================================");
    console.log("📧 PASSWORD RESET EMAIL (Development Mode)");
    console.log("==========================================");
    console.log(`To: ${email}`);
    console.log(`Subject: Password Reset Request`);
    console.log(`\nReset Link: ${resetUrl}`);
    console.log(`\nToken: ${resetToken}`);
    console.log("==========================================\n");
    return; // Don't throw error, just log for development
  }

  let transporter;
  try {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    // Verify connection
    await transporter.verify();
    console.log("✅ Email server is ready to send messages");
  } catch (error) {
    console.error("❌ Email configuration error:", error.message);
    console.log("\n==========================================");
    console.log("📧 PASSWORD RESET EMAIL (Fallback - Email not configured)");
    console.log("==========================================");
    console.log(`To: ${email}`);
    console.log(`Reset Link: ${resetUrl}`);
    console.log(`Token: ${resetToken}`);
    console.log("==========================================\n");
    throw new Error(`Email configuration error: ${error.message}`);
  }

  const mailOptions = {
    from: `"NestAway" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Password Reset Request",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #FF385C;">Password Reset Request</h2>
        <p>You requested to reset your password. Click the button below to reset it:</p>
        <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #FF385C; color: white; text-decoration: none; border-radius: 8px; margin: 20px 0;">
          Reset Password
        </a>
        <p>Or copy and paste this link into your browser:</p>
        <p style="word-break: break-all; color: #666; background: #f5f5f5; padding: 10px; border-radius: 4px;">${resetUrl}</p>
        <p style="color: #666; font-size: 12px; margin-top: 30px;">
          This link will expire in 1 hour. If you didn't request this, please ignore this email.
        </p>
      </div>
    `,
    text: `Password Reset Request\n\nClick this link to reset your password:\n${resetUrl}\n\nThis link will expire in 1 hour.`
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Password reset email sent to ${email}`);
    console.log(`   Message ID: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error("❌ Error sending password reset email:", error);
    console.log("\n==========================================");
    console.log("📧 PASSWORD RESET EMAIL (Error Fallback)");
    console.log("==========================================");
    console.log(`To: ${email}`);
    console.log(`Reset Link: ${resetUrl}`);
    console.log(`Token: ${resetToken}`);
    console.log("==========================================\n");
    throw error;
  }
};

module.exports = sendPasswordResetEmail;

