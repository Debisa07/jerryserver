import mongoose from 'mongoose';

const fundingOpportunitySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Funding title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  type: {
    type: String,
    enum: ['grant', 'loan', 'equity', 'competition', 'microfinance'],
    required: true
  },
  provider: {
    name: {
      type: String,
      required: true
    },
    logo: String,
    website: String,
    contact: String
  },
  
  amount: {
    min: Number,
    max: Number,
    currency: {
      type: String,
      default: 'USD'
    }
  },
  
  eligibility: {
    businessStage: [String],
    industries: [String],
    location: [String],
    minRevenue: Number,
    maxRevenue: Number,
    womenOwned: {
      type: Boolean,
      default: true
    }
  },
  
  applicationDeadline: Date,
  
  requirements: [String],
  
  applicationProcess: String,
  applicationUrl: String,
  
  status: {
    type: String,
    enum: ['open', 'closed', 'upcoming'],
    default: 'open'
  },
  
  applications: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    appliedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['submitted', 'under_review', 'approved', 'rejected'],
      default: 'submitted'
    },
    documents: [{
      name: String,
      url: String
    }],
    notes: String
  }],
  
  successStories: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    amount: Number,
    story: String,
    date: Date
  }],
  
  tags: [String],
  
  views: {
    type: Number,
    default: 0
  },
  
  featured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

const FundingOpportunity = mongoose.model('FundingOpportunity', fundingOpportunitySchema);

export default FundingOpportunity;
