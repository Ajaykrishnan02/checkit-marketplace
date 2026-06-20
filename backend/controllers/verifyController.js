const nodemailer = require('nodemailer');
const twilio = require('twilio');

// Initialize Twilio client interface
const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// Initialize Nodemailer email transporter configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// 1. SEND REAL EMAIL VERIFICATION LINK
exports.sendEmailVerification = async (req, res) => {
  try {
    const { email } = req.body;

    const mailOptions = {
      from: `"CHECKIT! Marketplace" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Verify Your CHECKIT! Account Registration",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0891b2;">Welcome to CHECKIT!</h2>
          <p>Thank you for signing up. Please verify your email address to complete your account setup.</p>
          <div style="margin: 25px 0;">
            <span style="background-color: #ecfeff; border: 1px solid #cffafe; color: #0891b2; padding: 10px 20px; border-radius: 5px; font-weight: bold; font-size: 16px;">
              Email Status: Checked ✓
            </span>
          </div>
          <p style="font-size: 12px; color: #64748b;">If you did not initiate this request, you can safely ignore this message.</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    res.status(200).json({ success: true, message: "Verification email sent successfully!" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Email delivery failed", error: err.message });
  }
};

// 2. SEND REAL SMS OTP CODE VIA TWILIO VERIFY
exports.sendPhoneOtp = async (req, res) => {
  try {
    const { phone } = req.body; // E.g., "+919876543210" (Must include country code)

    const verification = await twilioClient.verify.v2
      .services(process.env.TWILIO_VERIFY_SERVICE_SID)
      .verifications.create({ to: phone, channel: 'sms' });

    res.status(200).json({ success: true, status: verification.status });
  } catch (err) {
    res.status(500).json({ success: false, message: "SMS delivery failed", error: err.message });
  }
};

// 3. CHECK WRITTEN OTP TO CONFIRM VALIDATION
// FIX IN: backend/controllers/verifyController.js
exports.verifyPhoneOtp = async (req, res) => {
  try {
    const { phone, code } = req.body;

    console.log(`Checking OTP for phone: ${phone} with code: ${code}`); // Log to terminal to double check values

    const verificationCheck = await twilioClient.verify.v2
      .services(process.env.TWILIO_VERIFY_SERVICE_SID)
      .verificationChecks.create({ 
        to: phone, 
        code: String(code).trim() // Force conversion to a clean string format
      });

    if (verificationCheck.status === 'approved') {
      res.status(200).json({ success: true, message: "Phone number verified!" });
    } else {
      res.status(400).json({ success: false, message: "Incorrect or expired OTP configuration code." });
    }
  } catch (err) {
    console.error("Twilio Verify Error Details:", err.message);
    res.status(500).json({ success: false, message: "Invalid validation token code.", error: err.message });
  }
};