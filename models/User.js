// models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  // Authentication
  phone: {
    type: String,
    required: true,
    unique: true,
    match: [/^\+234[0-9]{10}$/, 'Please enter a valid Nigerian phone number']
  },
  email: {
    type: String,
    sparse: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: { type: String, required: true },

  // Profile
  personalInfo: {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    gender: { type: String, enum: ['male', 'female', 'other'], required: true },
    profilePhoto: { type: String, default: '' }
  },

  // Gamification
  archetype: {
    type: String,
    enum: ['SpeedRunner', 'Strategist', 'Connector'],
    required: true
  },
  level: { type: Number, default: 1 },
  xp: { type: Number, default: 0 },
  skillPoints: { type: Number, default: 3 },
  unlockedSkills: [{
    skillId: { type: String, required: true },
    skillName: { type: String, required: true },
    unlockedAt: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true }
  }],

  // Financial
  hustleGoal: {
    goalType: {
      type: String,
      enum: ['gaming_headset', 'sneakers', 'concert_tickets', 'laptop', 'generator', 'smartphone', 'custom'],
      required: true
    },
    customGoalName: { type: String, default: '' },
    targetAmount: { type: Number, required: true, min: 1000 },
    currentAmount: { type: Number, default: 0 },
    targetItem: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  },

  wallet: {
    availableBalance: { type: Number, default: 0, min: 0 },
    totalEarned: { type: Number, default: 0, min: 0 },
    pendingWithdrawal: { type: Number, default: 0, min: 0 },
    lastWithdrawal: { type: Date }
  },

  referralEarnings: { type: Number, default: 0 },
  totalReferralEarnings: { type: Number, default: 0 },
  withdrawnReferralEarnings: { type: Number, default: 0 },

  // Location
  location: {
    state: { type: String, required: true },
    city: { type: String, required: true },
    area: { type: String, required: true },
    coordinates: {
      latitude: { type: Number },
      longitude: { type: Number }
    }
  },

  // Verification
  isVerified: { type: Boolean, default: false },
  verificationStatus: {
    phoneVerified: { type: Boolean, default: false },
    emailVerified: { type: Boolean, default: false },
    bvnVerified: { type: Boolean, default: false }
  },

  // Stats
  completedGigs: { type: Number, default: 0 },
  completedGames: { type: Number, default: 0 },
  referralCode: { type: String, unique: true },
  referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  totalEarnings: { type: Number, default: 0 },
  rating: { type: Number, default: 5.0, min: 0, max: 5 },

  // Timestamps
  createdAt: { type: Date, default: Date.now },
  lastLogin: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

userSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

userSchema.methods.withdrawReferralEarnings = async function () {
    if (this.referralEarnings < 16000) {
        throw new Error('You need at least ₦16,000 in referral earnings to withdraw');
    }

    const amountToWithdraw = this.referralEarnings;

    this.wallet.availableBalance += amountToWithdraw;
    this.withdrawnReferralEarnings += amountToWithdraw;
    this.referralEarnings = 0;

    await this.save();

    const Transaction = mongoose.model('Transaction');
    await Transaction.create({
        userId: this._id,
        reference: `REF-WITHDRAW-${Date.now()}`,
        type: 'referral_withdrawal',
        amount: amountToWithdraw,
        netAmount: amountToWithdraw,
        source: {
            type: 'referral_earnings',
            name: 'Referral Earnings Withdrawal'
        },
        description: `Withdrawn referral earnings of ₦${amountToWithdraw} to main wallet`,
        status: 'completed'
    });

    return {
        success: true,
        message: `₦${amountToWithdraw} referral earnings transferred to main wallet`,
        newBalance: this.wallet.availableBalance
    };
};

module.exports = mongoose.model('User', userSchema);