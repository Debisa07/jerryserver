import mongoose from 'mongoose';

const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: String,
  videoUrl: String,
  duration: Number, // in minutes
  resources: [{
    title: String,
    url: String,
    type: String
  }],
  order: Number
});

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Course title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Course description is required']
  },
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Business Finance', 'Marketing', 'Operations', 'Leadership', 'Technology', 'Sales', 'Legal', 'Other']
  },
  level: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  thumbnail: String,
  videoUrl: String, // Main course video/intro
  price: {
    type: Number,
    default: 0
  },
  duration: String, // e.g., "4 weeks", "10 hours"
  durationInHours: Number, // Optional numeric duration
  
  lessons: [lessonSchema],
  
  enrolledStudents: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    enrolledAt: {
      type: Date,
      default: Date.now
    },
    progress: {
      type: Number,
      default: 0
    },
    completedLessons: [Number],
    completed: {
      type: Boolean,
      default: false
    },
    completedAt: Date
  }],
  
  ratings: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    review: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  averageRating: {
    type: Number,
    default: 0
  },
  
  tags: [String],
  
  isPublished: {
    type: Boolean,
    default: false
  },
  
  publishedAt: Date
}, {
  timestamps: true
});

// Calculate average rating
courseSchema.methods.calculateAverageRating = function() {
  if (this.ratings.length === 0) {
    this.averageRating = 0;
  } else {
    const sum = this.ratings.reduce((acc, rating) => acc + rating.rating, 0);
    this.averageRating = sum / this.ratings.length;
  }
};

const Course = mongoose.model('Course', courseSchema);

export default Course;
