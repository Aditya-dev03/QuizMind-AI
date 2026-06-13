const nodemailer = require('nodemailer');

/**
 * Creates a reusable Nodemailer transporter configured for Gmail SMTP.
 * Reads credentials from environment variables set in .env.
 */
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

/**
 * Sends a password reset email to the user.
 * @param {string} toEmail - Recipient email address
 * @param {string} resetToken - The secure reset token
 */
const sendPasswordResetEmail = async (toEmail, resetToken) => {
  const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;

  const htmlBody = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <style>
    body { margin: 0; padding: 0; background: #0a0a0a; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    .container { max-width: 540px; margin: 40px auto; background: #111; border: 1px solid rgba(255,255,255,0.08); border-radius: 24px; overflow: hidden; }
    .header { background: linear-gradient(135deg, #7c3aed 0%, #2563eb 100%); padding: 36px 40px; text-align: center; }
    .header-icon { background: rgba(255,255,255,0.15); width: 56px; height: 56px; border-radius: 16px; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 16px; }
    .header h1 { margin: 0; font-size: 24px; font-weight: 800; color: #fff; letter-spacing: -0.5px; }
    .header p { margin: 6px 0 0; font-size: 14px; color: rgba(255,255,255,0.75); }
    .body { padding: 40px; }
    .body p { color: #a1a1aa; font-size: 15px; line-height: 1.7; margin: 0 0 20px; }
    .body strong { color: #e4e4e7; }
    .btn-wrap { text-align: center; margin: 32px 0; }
    .btn { display: inline-block; background: linear-gradient(135deg, #7c3aed 0%, #2563eb 100%); color: #fff !important; text-decoration: none; font-weight: 700; font-size: 15px; padding: 16px 36px; border-radius: 50px; letter-spacing: 0.2px; }
    .divider { border: none; border-top: 1px solid rgba(255,255,255,0.07); margin: 28px 0; }
    .link-wrap { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); border-radius: 12px; padding: 14px 18px; word-break: break-all; }
    .link-wrap a { color: #a78bfa; font-size: 13px; text-decoration: none; }
    .footer { padding: 24px 40px; text-align: center; }
    .footer p { color: #52525b; font-size: 12px; margin: 4px 0; }
    .warning { background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.2); border-radius: 10px; padding: 14px 18px; margin-top: 20px; }
    .warning p { color: #fca5a5; font-size: 13px; margin: 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="header-icon">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
      </div>
      <h1>QuizMind AI</h1>
      <p>Password Reset Request</p>
    </div>
    
    <div class="body">
      <p>Hi there,</p>
      <p>We received a request to reset the password for your <strong>QuizMind AI</strong> account associated with this email address.</p>
      <p>Click the button below to choose a new password. This link is valid for <strong>1 hour</strong>.</p>
      
      <div class="btn-wrap">
        <a href="${resetUrl}" class="btn">Reset My Password</a>
      </div>
      
      <hr class="divider" />
      
      <p style="font-size: 13px; color: #71717a;">If the button above doesn't work, copy and paste this link into your browser:</p>
      <div class="link-wrap">
        <a href="${resetUrl}">${resetUrl}</a>
      </div>
      
      <div class="warning">
        <p>⚠️ If you did not request a password reset, please ignore this email. Your account remains secure and no changes have been made.</p>
      </div>
    </div>
    
    <div class="footer">
      <p>© ${new Date().getFullYear()} QuizMind AI. All rights reserved.</p>
      <p>This is an automated message, please do not reply.</p>
    </div>
  </div>
</body>
</html>
  `;

  const transporter = createTransporter();

  await transporter.sendMail({
    from: `"QuizMind AI" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'Reset Your QuizMind Password',
    html: htmlBody,
  });

  console.log(`[EMAIL] Password reset email sent to ${toEmail}`);
};

module.exports = { sendPasswordResetEmail };
