// routes/auth.js
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { sendSMS } = require('../utils/smsService');

const router = express.Router();

// Send verification code
router.post('/send-verification', async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    // Generate 6-digit code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // In production, store in Redis or database
    req.app.locals.verificationCodes = req.app.locals.verificationCodes || {};
    req.app.locals.verificationCodes[phoneNumber] = {
      code: verificationCode,
      expiresAt
    };

    // Send SMS (mock implementation)
    await sendSMS(phoneNumber, `Your HustleHive verification code is: ${verificationCode}`);

    res.json({
      success: true,
      message: 'Verification code sent successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to send verification code'
    });
  }
});

// Verify phone number
router.post('/verify-phone', async (req, res) => {
  try {
    const { phoneNumber, code } = req.body;

    const storedCode = req.app.locals.verificationCodes?.[phoneNumber];

    if (!storedCode || storedCode.code !== code) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification code'
      });
    }

    if (new Date() > storedCode.expiresAt) {
      return res.status(400).json({
        success: false,
        message: 'Verification code has expired'
      });
    }

    // Generate temporary token for profile completion
    const token = jwt.sign(
      { phoneNumber, step: 'verification' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Clean up used code
    delete req.app.locals.verificationCodes[phoneNumber];

    res.json({
      success: true,
      token,
      message: 'Phone number verified successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Verification failed'
    });
  }
});

const { generateReferralCode } = require('../utils/referral');

// Complete profile
router.post('/complete-profile', async (req, res) => {
  try {
    const { phone, personalInfo, email, location, password, referralCode: invitingUserReferralCode } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this phone number'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    let referredBy = null;
    if (invitingUserReferralCode) {
        const referringUser = await User.findOne({ referralCode: invitingUserReferralCode });
        if (referringUser) {
            referredBy = referringUser._id;
        }
    }

    const referralCode = await generateReferralCode();

    // Create user
    const user = new User({
      phone,
      personalInfo,
      email,
      location,
      password: hashedPassword,
      isVerified: true,
      verificationStatus: {
        phoneVerified: true
      },
      referralCode,
      referredBy,
    });

    await user.save();

    if (referredBy) {
        const referringUser = await User.findById(referredBy);
        if (referringUser) {
            referringUser.referrals.push(user._id);

            // Award bonus to referrer
            referringUser.wallet.availableBalance += 100;

            // Award bonus to new user
            user.wallet.availableBalance += 100;

            await referringUser.save();

            // Create transaction for referrer
            await Transaction.create({
                userId: referringUser._id,
                reference: `REF-${user._id}-${Date.now()}`,
                type: 'referral_bonus',
                amount: 100,
                netAmount: 100,
                description: `Referral bonus for referring ${user.personalInfo.firstName}`,
                status: 'completed',
            });

            // Create transaction for new user
            await Transaction.create({
                userId: user._id,
                reference: `REF-${referringUser._id}-${Date.now()}`,
                type: 'referral_bonus',
                amount: 100,
                netAmount: 100,
                description: `Referral bonus for being referred by ${referringUser.personalInfo.firstName}`,
                status: 'completed',
            });
        }
    }

    // Generate auth token
    const token = jwt.sign(
      { userId: user._id, phone: user.phone },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      token,
      userId: user._id,
      message: 'Profile created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Profile creation failed'
    });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;

    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid phone number or password'
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid phone number or password'
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    const token = jwt.sign(
      { userId: user._id, phone: user.phone },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      token,
      userId: user._id,
      user: {
        firstName: user.personalInfo.firstName,
        lastName: user.personalInfo.lastName,
        archetype: user.archetype,
        level: user.level
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Login failed'
    });
  }
});

module.exports = router;