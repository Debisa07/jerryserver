import express from 'express';
import User from '../models/User.js';
import Course from '../models/Course.js';
import MentorshipSession from '../models/MentorshipSession.js';
import FundingOpportunity from '../models/FundingOpportunity.js';
import CommunityPost from '../models/CommunityPost.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/analytics/dashboard
// @desc    Get user dashboard analytics
// @access  Private
router.get('/dashboard', protect, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get enrolled courses
    const enrolledCourses = await Course.find({
      'enrolledStudents.user': userId
    });

    const courseStats = {
      total: enrolledCourses.length,
      completed: enrolledCourses.filter(course => {
        const enrollment = course.enrolledStudents.find(
          s => s.user.toString() === userId
        );
        return enrollment && enrollment.completed;
      }).length,
      inProgress: enrolledCourses.filter(course => {
        const enrollment = course.enrolledStudents.find(
          s => s.user.toString() === userId
        );
        return enrollment && !enrollment.completed && enrollment.progress > 0;
      }).length
    };

    // Get mentorship sessions
    const mentorshipSessions = await MentorshipSession.find({
      $or: [{ mentor: userId }, { mentee: userId }]
    });

    const mentorshipStats = {
      total: mentorshipSessions.length,
      completed: mentorshipSessions.filter(s => s.status === 'completed').length,
      upcoming: mentorshipSessions.filter(s => 
        s.status === 'accepted' && new Date(s.scheduledDate) > new Date()
      ).length
    };

    // Get funding applications
    const fundingApplications = await FundingOpportunity.find({
      'applications.user': userId
    });

    const fundingStats = {
      applied: fundingApplications.length,
      approved: fundingApplications.filter(opp => {
        const app = opp.applications.find(a => a.user.toString() === userId);
        return app && app.status === 'approved';
      }).length
    };

    // Get community engagement
    const userPosts = await CommunityPost.find({ author: userId });
    const totalLikes = userPosts.reduce((sum, post) => sum + post.likes.length, 0);
    const totalComments = userPosts.reduce((sum, post) => sum + post.comments.length, 0);

    const communityStats = {
      posts: userPosts.length,
      likes: totalLikes,
      comments: totalComments
    };

    res.json({
      status: 'success',
      data: {
        courses: courseStats,
        mentorship: mentorshipStats,
        funding: fundingStats,
        community: communityStats
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/analytics/platform
// @desc    Get platform-wide statistics
// @access  Public
router.get('/platform', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ isActive: true });
    const totalEntrepreneurs = await User.countDocuments({ role: 'entrepreneur', isActive: true });
    const totalMentors = await User.countDocuments({ role: 'mentor', isActive: true });
    const totalInvestors = await User.countDocuments({ role: 'investor', isActive: true });
    
    const totalCourses = await Course.countDocuments({ isPublished: true });
    const totalEnrollments = await Course.aggregate([
      { $unwind: '$enrolledStudents' },
      { $count: 'total' }
    ]);

    const totalMentorshipSessions = await MentorshipSession.countDocuments();
    const completedSessions = await MentorshipSession.countDocuments({ status: 'completed' });

    const totalFundingOpportunities = await FundingOpportunity.countDocuments({ status: 'open' });
    const totalApplications = await FundingOpportunity.aggregate([
      { $unwind: '$applications' },
      { $count: 'total' }
    ]);

    const approvedFunding = await FundingOpportunity.aggregate([
      { $unwind: '$applications' },
      { $match: { 'applications.status': 'approved' } },
      { $count: 'total' }
    ]);

    const totalPosts = await CommunityPost.countDocuments({ isHidden: false });

    res.json({
      status: 'success',
      data: {
        users: {
          total: totalUsers,
          entrepreneurs: totalEntrepreneurs,
          mentors: totalMentors,
          investors: totalInvestors
        },
        courses: {
          total: totalCourses,
          enrollments: totalEnrollments[0]?.total || 0
        },
        mentorship: {
          total: totalMentorshipSessions,
          completed: completedSessions
        },
        funding: {
          opportunities: totalFundingOpportunities,
          applications: totalApplications[0]?.total || 0,
          approved: approvedFunding[0]?.total || 0
        },
        community: {
          posts: totalPosts
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

export default router;
