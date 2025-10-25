import express from 'express';
import MentorshipSession from '../models/MentorshipSession.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// @route   POST /api/mentorship/request
// @desc    Request a mentorship session
// @access  Private
router.post('/request', protect, async (req, res) => {
  try {
    const { mentorId, title, description, topics, goals, scheduledDate } = req.body;

    // Check if mentor exists
    const mentor = await User.findById(mentorId);
    if (!mentor || mentor.role !== 'mentor') {
      return res.status(404).json({
        status: 'error',
        message: 'Mentor not found'
      });
    }

    const session = await MentorshipSession.create({
      mentor: mentorId,
      mentee: req.user.id,
      title,
      description,
      topics,
      goals,
      scheduledDate,
      status: 'pending'
    });

    await session.populate('mentor mentee', 'firstName lastName email avatar');

    // Notify mentor
    await Notification.create({
      user: mentorId,
      type: 'mentorship_request',
      message: `${session.mentee.firstName} ${session.mentee.lastName} requested mentorship: ${title}`,
      meta: { sessionId: session._id }
    });

    res.status(201).json({
      status: 'success',
      data: { session }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   POST /api/mentorship/offer
// @desc    Mentor offers a mentorship session to a mentee
// @access  Private (mentor only)
router.post('/offer', protect, async (req, res) => {
  try {
    const { menteeId, title, description, topics, goals, scheduledDate } = req.body;

    // Ensure current user is a mentor
    const me = await User.findById(req.user.id);
    if (!me || me.role !== 'mentor') {
      return res.status(403).json({
        status: 'error',
        message: 'Only mentors can offer sessions'
      });
    }

    // Check if mentee exists
    const mentee = await User.findById(menteeId);
    if (!mentee || mentee.role !== 'entrepreneur') {
      return res.status(404).json({
        status: 'error',
        message: 'Mentee not found'
      });
    }

    const session = await MentorshipSession.create({
      mentor: req.user.id,
      mentee: menteeId,
      title,
      description,
      topics,
      goals,
      scheduledDate,
      status: 'pending'
    });

    await session.populate('mentor mentee', 'firstName lastName email avatar');

    // Notify mentee
    await Notification.create({
      user: menteeId,
      type: 'mentorship_offer',
      message: `${session.mentor.firstName} ${session.mentor.lastName} offered a mentorship session: ${title}`,
      meta: { sessionId: session._id }
    });

    res.status(201).json({
      status: 'success',
      data: { session }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/mentorship/sessions
// @desc    Get user's mentorship sessions
// @access  Private
router.get('/sessions', protect, async (req, res) => {
  try {
    const { status } = req.query;
    
    let query = {
      $or: [
        { mentor: req.user.id },
        { mentee: req.user.id }
      ]
    };

    if (status) query.status = status;

    const sessions = await MentorshipSession.find(query)
      .populate('mentor mentee', 'firstName lastName email avatar businessName')
      .sort('-createdAt');

    res.json({
      status: 'success',
      results: sessions.length,
      data: { sessions }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   PUT /api/mentorship/sessions/:id
// @desc    Update mentorship session
// @access  Private
router.put('/sessions/:id', protect, async (req, res) => {
  try {
    const session = await MentorshipSession.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        status: 'error',
        message: 'Session not found'
      });
    }

    // Check authorization
    if (session.mentor.toString() !== req.user.id && session.mentee.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized'
      });
    }

    const allowedUpdates = ['status', 'scheduledDate', 'meetingLink', 'meetingNotes', 'actionItems', 'feedback'];
    const updates = {};
    
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const updatedSession = await MentorshipSession.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate('mentor mentee', 'firstName lastName email avatar');

    // If accepted, notify the counterpart
    if (updates.status === 'accepted') {
      const notifyUserId = updatedSession.mentor._id.toString() === req.user.id
        ? updatedSession.mentee._id
        : updatedSession.mentor._id;
      await Notification.create({
        user: notifyUserId,
        type: 'mentorship_accepted',
        message: `Your mentorship session "${updatedSession.title}" was accepted`,
        meta: { sessionId: updatedSession._id }
      });
    }

    // If completed, update mentor's profile stats
    if (updates.status === 'completed' && session.status !== 'completed') {
      const mentor = await User.findById(updatedSession.mentor._id);
      if (mentor) {
        // Count total completed sessions for this mentor
        const completedCount = await MentorshipSession.countDocuments({
          mentor: mentor._id,
          status: 'completed'
        });
        
        // Update mentor's stats (you can customize these fields in your User model)
        await User.findByIdAndUpdate(mentor._id, {
          $set: {
            'stats.menteesHelped': completedCount,
            'stats.sessionsCompleted': completedCount
          }
        });
      }
    }

    res.json({
      status: 'success',
      data: { session: updatedSession }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   POST /api/mentorship/sessions/:id/feedback
// @desc    Submit feedback for a session
// @access  Private
router.post('/sessions/:id/feedback', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const session = await MentorshipSession.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        status: 'error',
        message: 'Session not found'
      });
    }

    const isMentor = session.mentor.toString() === req.user.id;
    const isMentee = session.mentee.toString() === req.user.id;

    if (!isMentor && !isMentee) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized'
      });
    }

    if (isMentor) {
      session.feedback.mentorFeedback = {
        rating,
        comment,
        submittedAt: Date.now()
      };
    } else {
      session.feedback.menteeFeedback = {
        rating,
        comment,
        submittedAt: Date.now()
      };
    }

    await session.save();

    res.json({
      status: 'success',
      data: { session }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

export default router;
