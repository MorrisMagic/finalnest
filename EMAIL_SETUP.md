# Email Setup Guide

## Problem: Not Receiving Password Reset Emails

If you're not receiving password reset emails, follow these steps:

## Option 1: Development Mode (No Email Setup Required)

If you're in development, the system will automatically log the reset link to the console instead of sending emails. Just check your server console output when you request a password reset.

## Option 2: Gmail Setup (Production)

### Step 1: Enable 2-Step Verification
1. Go to your Google Account settings
2. Navigate to Security
3. Enable 2-Step Verification

### Step 2: Generate App Password
1. Go to Google Account → Security
2. Under "2-Step Verification", click "App passwords"
3. Select "Mail" and "Other (Custom name)"
4. Enter "NestAway" as the name
5. Click "Generate"
6. Copy the 16-character password (no spaces)

### Step 3: Update .env File

Add these to your `server/.env` file:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-16-character-app-password
FRONT_URL=http://localhost:3000
```

### Step 4: Restart Server

After updating the .env file, restart your server:
```bash
cd server
npm run dev
```

## Option 3: Use Other Email Services

### Using Outlook/Hotmail

Update `server/utils/sendPasswordResetEmail.js`:

```javascript
const transporter = nodemailer.createTransport({
  host: "smtp-mail.outlook.com",
  secureConnection: false,
  port: 587,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});
```

### Using SendGrid

1. Sign up at https://sendgrid.com
2. Get your API key
3. Update the transporter:

```javascript
const transporter = nodemailer.createTransport({
  host: "smtp.sendgrid.net",
  port: 587,
  auth: {
    user: "apikey",
    pass: process.env.SENDGRID_API_KEY
  }
});
```

### Using Mailtrap (Testing)

1. Sign up at https://mailtrap.io
2. Get your SMTP credentials
3. Update the transporter:

```javascript
const transporter = nodemailer.createTransport({
  host: "smtp.mailtrap.io",
  port: 2525,
  auth: {
    user: process.env.MAILTRAP_USER,
    pass: process.env.MAILTRAP_PASS
  }
});
```

## Troubleshooting

### Check Server Console
- Look for email error messages in your server console
- The system will log reset links in development mode

### Check Spam Folder
- Password reset emails might go to spam
- Check your spam/junk folder

### Verify Environment Variables
Make sure your `.env` file is in the `server` folder and contains:
```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
FRONT_URL=http://localhost:3000
```

### Test Email Configuration
The server will log "✅ Email server is ready to send messages" if configured correctly.

## Quick Test

1. Request a password reset from the frontend
2. Check your server console - you should see the reset link logged
3. Copy the link and use it to reset your password

## Development Mode

In development, the system automatically logs reset links to the console instead of sending emails. This is perfect for testing without email setup!

