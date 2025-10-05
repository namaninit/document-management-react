const express = require("express");
const router = express.Router();

// In-memory OTP store (for testing only)
const otpStore = {};

/**
 * POST /api/auth/send-otp
 * Body: { mobile: "9876543210" }
 * Generates a 6-digit OTP and returns it for testing
 */
router.post("/send-otp", (req, res) => {
  const { mobile } = req.body;

  if (!mobile || mobile.length !== 10) {
    return res.status(400).json({ message: "Invalid mobile number" });
  }

  // Generate random 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000);

  // Store OTP temporarily
  otpStore[mobile] = otp;

  console.log(`OTP for ${mobile}: ${otp}`); // ✅ For testing in console

  // Respond to frontend (include OTP for testing only)
  res.json({ message: "OTP sent successfully", otp });
});

/**
 * POST /api/auth/validate-otp
 * Body: { mobile: "9876543210", otp: "123456" }
 * Validates OTP and returns a fake JWT token
 */
router.post("/validate-otp", (req, res) => {
  const { mobile, otp } = req.body;

  if (!mobile || !otp) {
    return res.status(400).json({ message: "Invalid input" });
  }

  const storedOtp = otpStore[mobile];

  if (!storedOtp) {
    return res.status(400).json({ message: "OTP not found. Request a new one." });
  }

  if (parseInt(otp) === storedOtp) {
    // ✅ OTP is correct, generate fake token
    const token = "fake-jwt-token-" + mobile;

    // Remove OTP from store (one-time use)
    delete otpStore[mobile];

    return res.json({ token });
  } else {
    return res.status(400).json({ message: "Invalid OTP" });
  }
});

module.exports = router;
