/**
 * Email Service - SIMPLIFIED VERSION
 * Direct nodemailer setup for OTP sending
 */

const nodemailer = require('nodemailer');

// Global transporter instance
let transporter = null;

/**
 * Create email transporter (simplified - Gmail focus)
 */
function createTransporter() {
  console.log('🔌 Creating email transporter...');
  console.log('📧 Email provider:', process.env.EMAIL_PROVIDER || 'gmail');
  console.log('📧 Email user:', process.env.EMAIL_USER);

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error('❌ EMAIL_USER or EMAIL_PASS not set in .env');
    return null;
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS, // Use Gmail App Password (NOT regular password)
    },
  });
}

/**
 * Get or create transporter
 */
function getTransporter() {
  if (!transporter) {
    transporter = createTransporter();
  }
  return transporter;
}

/**
 * Send OTP Email - Direct and Simple
 */
async function sendOTPEmail(recipientEmail, otp, userName = 'User') {
  try {
    console.log('\n🚀 === SENDING OTP EMAIL ===');
    console.log('📧 To:', recipientEmail);
    console.log('🔐 OTP:', otp);
    console.log('👤 Name:', userName);

    const transport = getTransporter();
    
    if (!transport) {
      throw new Error('Email transporter not configured. Check EMAIL_USER and EMAIL_PASS in .env');
    }

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: recipientEmail,
      subject: '🔐 BioCheckIn Verification Code - ' + otp,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; background-color: #f5f5f5; margin: 0; padding: 20px; }
              .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 40px; border-radius: 8px; }
              .header { text-align: center; margin-bottom: 30px; }
              .logo { font-size: 28px; font-weight: bold; color: #1a1c2e; margin-bottom: 10px; }
              .title { font-size: 22px; color: #1a1c2e; margin: 0; }
              .otp-box { background: linear-gradient(135deg, #fbbf24 0%, #f97316 100%); color: #1a1c2e; padding: 30px; border-radius: 8px; text-align: center; margin: 30px 0; }
              .otp-code { font-size: 48px; font-weight: bold; letter-spacing: 8px; font-family: 'Courier New', monospace; }
              .otp-label { font-size: 14px; color: rgba(0,0,0,0.7); margin-top: 10px; }
              .expiry { color: #666; font-size: 14px; margin-top: 20px; padding: 10px; background-color: #f0f0f0; border-radius: 4px; border-left: 4px solid #fbbf24; }
              .footer { text-align: center; margin-top: 30px; color: #999; font-size: 12px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <div class="logo">🔐 BioCheckIn</div>
                <h1 class="title">Email Verification</h1>
              </div>

              <p>Hi ${userName},</p>
              <p>Your email verification code is:</p>

              <div class="otp-box">
                <div class="otp-code">${otp}</div>
                <div class="otp-label">6-DIGIT VERIFICATION CODE</div>
              </div>

              <div class="expiry">
                ⏱️ This code expires in <strong>5 minutes</strong>. Do NOT share it with anyone.
              </div>

              <p style="color: #666; font-size: 14px;">
                <strong>Security Note:</strong> BioCheckIn will never ask for your code via email. If you didn't request this code, please ignore this email.
              </p>

              <div class="footer">
                <p>&copy; 2026 BioCheckIn. All rights reserved.</p>
              </div>
            </div>
          </body>
        </html>
      `,
      text: `Your BioCheckIn verification code is: ${otp}. This code expires in 5 minutes. Do not share it with anyone.`,
    };

    console.log('📮 Mail options prepared');
    console.log('   From:', mailOptions.from);
    console.log('   To:', mailOptions.to);
    console.log('   Subject:', mailOptions.subject);

    const info = await transport.sendMail(mailOptions);
    
    console.log('✅ EMAIL SENT SUCCESSFULLY!');
    console.log('📋 Message ID:', info.messageId);
    console.log('📊 Response:', info.response);
    console.log('=== END ===\n');

    return {
      success: true,
      messageId: info.messageId,
      message: 'OTP email sent successfully',
    };
  } catch (error) {
    console.error('\n❌ === EMAIL SEND FAILED ===');
    console.error('🔴 Error:', error.message);
    console.error('📧 Details:', error);
    console.error('=== END ===\n');
    throw error;
  }
}

module.exports = {
  sendOTPEmail,
  getTransporter,
  createTransporter,
};
