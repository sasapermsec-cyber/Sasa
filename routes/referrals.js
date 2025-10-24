const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Referral = require('../models/Referral');
const Transaction = require('../models/Transaction');

// @route   POST api/referrals/complete-onboarding
// @desc    Credit referrer when a referred user completes onboarding
// @access  Private
router.post('/complete-onboarding', auth, async (req, res) => {
    try {
        const referredUserId = req.user.userId;

        const referral = await Referral.findOne({ referredUser: referredUserId, status: 'pending' }).populate('referrer');
        if (!referral) {
            return res.status(404).json({ msg: 'No pending referral found for this user' });
        }

        const referrer = referral.referrer;
        referrer.referralEarnings += referral.amount;
        referrer.totalReferralEarnings += referral.amount;
        await referrer.save();

        referral.status = 'credited';
        referral.creditedAt = new Date();
        await referral.save();

        await Transaction.create({
            userId: referrer._id,
            reference: `REF-${referral._id}-${Date.now()}`,
            type: 'referral_earning',
            amount: referral.amount,
            netAmount: referral.amount,
            source: {
                type: 'referral',
                id: referral._id,
                name: 'Referral Bonus'
            },
            description: `Referral earnings for ${referredUserId}`,
            status: 'completed'
        });

        res.json({ msg: 'Referrer credited successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/referrals/payout
// @desc    Withdraw referral earnings to main wallet
// @access  Private
router.post('/payout', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        const result = await user.withdrawReferralEarnings();

        res.json(result);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
