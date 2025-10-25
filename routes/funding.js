import express from 'express';
import FundingOpportunity from '../models/FundingOpportunity.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/funding
// @desc    Get all funding opportunities
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { type, status, industry } = req.query;
    
    let query = {};
    
    if (type) query.type = type;
    if (status) query.status = status;
    if (industry) query['eligibility.industries'] = { $in: [industry] };

    const opportunities = await FundingOpportunity.find(query)
      .sort('-createdAt');

    res.json({
      status: 'success',
      results: opportunities.length,
      data: { opportunities }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/funding/:id
// @desc    Get single funding opportunity
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const opportunity = await FundingOpportunity.findById(req.params.id);

    if (!opportunity) {
      return res.status(404).json({
        status: 'error',
        message: 'Funding opportunity not found'
      });
    }

    // Increment views
    opportunity.views += 1;
    await opportunity.save();

    res.json({
      status: 'success',
      data: { opportunity }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   POST /api/funding
// @desc    Create funding opportunity
// @access  Private (Admin/Investor)
router.post('/', protect, authorize('investor', 'mentor'), async (req, res) => {
  try {
    const opportunity = await FundingOpportunity.create(req.body);

    res.status(201).json({
      status: 'success',
      data: { opportunity }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   POST /api/funding/:id/apply
// @desc    Apply for funding
// @access  Private
router.post('/:id/apply', protect, async (req, res) => {
  try {
    const opportunity = await FundingOpportunity.findById(req.params.id);

    if (!opportunity) {
      return res.status(404).json({
        status: 'error',
        message: 'Funding opportunity not found'
      });
    }

    // Check if already applied
    const alreadyApplied = opportunity.applications.some(
      app => app.user.toString() === req.user.id
    );

    if (alreadyApplied) {
      return res.status(400).json({
        status: 'error',
        message: 'You have already applied for this opportunity'
      });
    }

    opportunity.applications.push({
      user: req.user.id,
      documents: req.body.documents || [],
      notes: req.body.notes
    });

    await opportunity.save();

    res.json({
      status: 'success',
      message: 'Application submitted successfully',
      data: { opportunity }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/funding/my/applications
// @desc    Get user's funding applications
// @access  Private
router.get('/my/applications', protect, async (req, res) => {
  try {
    const opportunities = await FundingOpportunity.find({
      'applications.user': req.user.id
    }).populate('applications.user', 'firstName lastName email businessName');

    const myApplications = opportunities.map(opp => {
      const myApp = opp.applications.find(
        app => app.user._id.toString() === req.user.id
      );
      return {
        opportunity: {
          id: opp._id,
          title: opp.title,
          type: opp.type,
          amount: opp.amount,
          provider: opp.provider
        },
        application: myApp
      };
    });

    res.json({
      status: 'success',
      results: myApplications.length,
      data: { applications: myApplications }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

export default router;
