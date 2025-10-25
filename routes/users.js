import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/users
// @desc    Get all users (with filters)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { role, industry, location } = req.query;
    
    let query = { isActive: true };
    
    if (role) query.role = role;
    if (industry) query.industry = industry;
    if (location) query.location = new RegExp(location, 'i');

    const users = await User.find(query).select('-password');

    res.json({
      status: 'success',
      results: users.length,
      data: { users }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('coursesCompleted', 'title category')
      .populate('mentorshipSessions');

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    res.json({
      status: 'success',
      data: { user }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   PUT /api/users/:id
// @desc    Update user profile
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    // Check if user is updating their own profile
    if (req.user.id !== req.params.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to update this profile'
      });
    }

    const allowedUpdates = [
      'firstName', 'lastName', 'bio', 'businessName', 'industry', 
      'location', 'phone', 'website', 'businessStage', 'skills', 
      'interests', 'socialLinks', 'avatar', 'expertise', 'yearsOfExperience'
    ];

    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      status: 'success',
      data: { user }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/users/mentors/search
// @desc    Search for mentors
// @access  Private
router.get('/mentors/search', protect, async (req, res) => {
  try {
    const { expertise, industry } = req.query;
    
    let query = { role: 'mentor', isActive: true };
    
    if (expertise) query.expertise = { $in: [expertise] };
    if (industry) query.industry = industry;

    const mentors = await User.find(query).select('-password');

    res.json({
      status: 'success',
      results: mentors.length,
      data: { mentors }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

export default router;
