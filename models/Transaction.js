// models/Transaction.js
const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  // Core Info
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reference: {
    type: String,
    required: true,
    unique: true
  },
  type: {
    type: String,
    enum: [
      'gig_earning',
      'game_winning',
      'game_entry',
      'withdrawal',
      'deposit',
      'refund',
      'bonus',
      'penalty',
      'referral_bonus',
      'referral_withdrawal',
      'referral_earning',
    ],
    required: true
  },

  // Financial Details
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'NGN'
  },
  fee: {
    type: Number,
    default: 0
  },
  netAmount: {
    type: Number,
    required: true
  },

  // Source/Destination
  source: {
    type: { type: String }, // 'gig', 'game', 'wallet', 'bank'
    id: { type: mongoose.Schema.Types.ObjectId }, // gigId, gameId, etc.
    name: { type: String }
  },
  destination: {
    type: { type: String }, // 'wallet', 'bank_account', 'mobile_money'
    details: { type: String },
    reference: { type: String }
  },

  // Status
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'cancelled'],
    default: 'pending'
  },
  statusHistory: [{
    status: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    note: { type: String }
  }],

  // Metadata
  description: { type: String, required: true },
  metadata: mongoose.Schema.Types.Mixed,

  // Flutterwave Integration
  flutterwave: {
    transactionId: { type: Number },
    flwRef: { type: String },
    orderRef: { type: String },
    paymentType: { type: String }
  },

  // Timestamps
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  completedAt: { type: Date }
});

module.exports = mongoose.model('Transaction', transactionSchema);