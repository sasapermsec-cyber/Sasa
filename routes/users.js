// routes/users.js
const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Referral = require('../models/Referral');

const router = express.Router();

// Get user profile
router.get('/:userId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .select('-password')
      .populate('unlockedSkills.skillId');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user profile'
    });
  }
});

// Update archetype
router.patch('/:userId/archetype', auth, async (req, res) => {
  try {
    const { archetype } = req.body;

    if (!['SpeedRunner', 'Strategist', 'Connector'].includes(archetype)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid archetype'
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { archetype },
      { new: true }
    ).select('-password');

    res.json({
      success: true,
      user,
      message: 'Archetype updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update archetype'
    });
  }
});

// Update hustle goal
router.patch('/:userId/hustle-goal', auth, async (req, res) => {
  try {
    const { goalType, targetAmount, targetItem, customGoalName } = req.body;

    const goalData = {
      hustleGoal: {
        goalType,
        targetAmount,
        targetItem,
        currentAmount: 0,
        ...(customGoalName && { customGoalName })
      }
    };

    const user = await User.findByIdAndUpdate(
      req.params.userId,
      goalData,
      { new: true }
    ).select('-password');

    res.json({
      success: true,
      user,
      message: 'Hustle goal updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update hustle goal'
    });
  }
});

// Get user skills
router.get('/:userId/skills', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .select('unlockedSkills skillPoints');

    res.json({
      success: true,
      skills: user.unlockedSkills,
      skillPoints: user.skillPoints
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch skills'
    });
  }
});

// Unlock skill
router.post('/:userId/skills', auth, async (req, res) => {
  try {
    const { skillId, skillName } = req.body;

    const user = await User.findById(req.params.userId);

    if (user.unlockedSkills.some(skill => skill.skillId === skillId)) {
      return res.status(400).json({
        success: false,
        message: 'Skill already unlocked'
      });
    }

    if (user.skillPoints < 1) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient skill points'
      });
    }

    user.unlockedSkills.push({
      skillId,
      skillName,
      unlockedAt: new Date(),
      isActive: true
    });

    user.skillPoints -= 1;
    await user.save();

    res.json({
      success: true,
      message: 'Skill unlocked successfully',
      unlockedSkills: user.unlockedSkills,
      remainingSkillPoints: user.skillPoints
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to unlock skill'
    });
  }
});

// Update user location
router.patch('/:userId/location', auth, async (req, res) => {
  try {
    const { state, city, area, coordinates } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.userId,
      {
        location: {
          state,
          city,
          area,
          coordinates
        }
      },
      { new: true }
    ).select('-password');

    res.json({
      success: true,
      user,
      message: 'Location updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update location'
    });
  }
});

// Get current user's profile
router.get('/me', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).select('-password');
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Get user's referral details
router.get('/me/referrals', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).select('referralCode');
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        const referrals = await Referral.find({ referrer: req.user.userId })
            .populate('referredUser', 'personalInfo.firstName personalInfo.lastName createdAt');

        res.json({
            referralCode: user.referralCode,
            referrals,
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;