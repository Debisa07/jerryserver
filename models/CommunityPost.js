import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const communityPostSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Post title is required'],
    trim: true
  },
  content: {
    type: String,
    required: [true, 'Post content is required']
  },
  category: {
    type: String,
    enum: ['question', 'discussion', 'success_story', 'advice', 'resource', 'event', 'other'],
    default: 'discussion'
  },
  
  tags: [String],
  
  images: [String],
  
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  comments: [commentSchema],
  
  views: {
    type: Number,
    default: 0
  },
  
  isPinned: {
    type: Boolean,
    default: false
  },
  
  isResolved: {
    type: Boolean,
    default: false
  },
  
  reportedBy: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reason: String,
    reportedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  isHidden: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for search
communityPostSchema.index({ title: 'text', content: 'text', tags: 'text' });

const CommunityPost = mongoose.model('CommunityPost', communityPostSchema);

export default CommunityPost;
