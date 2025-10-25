import mongoose from 'mongoose';

const mentorshipSessionSchema = new mongoose.Schema({
  mentor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  mentee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: String,
  
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'completed', 'cancelled'],
    default: 'pending'
  },
  
  sessionType: {
    type: String,
    enum: ['one-time', 'ongoing'],
    default: 'one-time'
  },
  
  scheduledDate: Date,
  duration: Number, // in minutes
  
  meetingLink: String,
  meetingNotes: String,
  
  topics: [String],
  goals: [String],
  
  feedback: {
    mentorFeedback: {
      rating: {
        type: Number,
        min: 1,
        max: 5
      },
      comment: String,
      submittedAt: Date
    },
    menteeFeedback: {
      rating: {
        type: Number,
        min: 1,
        max: 5
      },
      comment: String,
      submittedAt: Date
    }
  },
  
  actionItems: [{
    description: String,
    completed: {
      type: Boolean,
      default: false
    },
    dueDate: Date
  }],
  
  nextSessionDate: Date
}, {
  timestamps: true
});

const MentorshipSession = mongoose.model('MentorshipSession', mentorshipSessionSchema);

export default MentorshipSession;
