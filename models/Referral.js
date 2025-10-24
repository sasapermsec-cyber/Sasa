const mongoose = require('mongoose');

const referralSchema = new mongoose.Schema({
  referrer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  referredUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  amount: { type: Number, default: 800 },
  status: { type: String, enum: ['pending', 'credited', 'withdrawn'], default: 'pending' },
  creditedAt: { type: Date }
});

module.exports = mongoose.model('Referral', referralSchema);
