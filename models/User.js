import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false
  },
  role: {
    type: String,
    enum: ['entrepreneur', 'mentor', 'investor'],
    default: 'entrepreneur'
  },
  avatar: {
    type: String,
    default: 'https://via.placeholder.com/150'
  },
  bio: {
    type: String,
    maxlength: 500
  },
  businessName: String,
  industry: String,
  location: String,
  phone: String,
  website: String,
  
  // Entrepreneur specific fields
  businessStage: {
    type: String,
    enum: ['idea', 'startup', 'growing', 'established'],
    default: 'idea'
  },
  fundingNeeded: Number,
  
  // Mentor specific fields
  expertise: [String],
  yearsOfExperience: Number,
  menteeCount: {
    type: Number,
    default: 0
  },
  
  // Investor specific fields
  investmentRange: {
    min: Number,
    max: Number
  },
  investmentFocus: [String],
  
  // Common fields
  skills: [String],
  interests: [String],
  socialLinks: {
    linkedin: String,
    twitter: String,
    facebook: String,
    instagram: String
  },
  
  // Platform stats
  coursesCompleted: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  }],
  mentorshipSessions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MentorshipSession'
  }],
  
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Get full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

const User = mongoose.model('User', userSchema);

export default User;
