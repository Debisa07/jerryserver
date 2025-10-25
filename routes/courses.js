import express from 'express';
import Course from '../models/Course.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/courses
// @desc    Get all courses
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category, level, search } = req.query;
    
    let query = { isPublished: true };
    
    if (category) query.category = category;
    if (level) query.level = level;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const courses = await Course.find(query)
      .populate('instructor', 'firstName lastName avatar expertise')
      .sort('-createdAt');

    res.json({
      status: 'success',
      results: courses.length,
      data: { courses }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/courses/my/enrolled
// @desc    Get user's enrolled courses
// @access  Private
router.get('/my/enrolled', protect, async (req, res) => {
  try {
    const courses = await Course.find({
      'enrolledStudents.user': req.user.id
    })
      .populate('instructor', 'firstName lastName avatar')
      .lean();

    const enrichedCourses = courses.map(course => {
      const enrollment = course.enrolledStudents.find(
        student => student.user.toString() === req.user.id
      );
      
      return {
        ...course,
        enrollment: {
          progress: enrollment?.progress || 0,
          completed: enrollment?.completed || false,
          enrolledAt: enrollment?.enrolledAt,
          completedAt: enrollment?.completedAt
        }
      };
    });

    res.json({
      status: 'success',
      results: enrichedCourses.length,
      data: { courses: enrichedCourses }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/courses/:id
// @desc    Get single course
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructor', 'firstName lastName avatar bio expertise')
      .populate('ratings.user', 'firstName lastName avatar');

    if (!course) {
      return res.status(404).json({
        status: 'error',
        message: 'Course not found'
      });
    }

    res.json({
      status: 'success',
      data: { course }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   POST /api/courses
// @desc    Create a course
// @access  Private (Mentor)
router.post('/', protect, authorize('mentor'), async (req, res) => {
  try {
    const courseData = {
      ...req.body,
      instructor: req.user.id
    };

    const course = await Course.create(courseData);

    res.status(201).json({
      status: 'success',
      data: { course }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   POST /api/courses/:id/enroll
// @desc    Enroll in a course
// @access  Private
router.post('/:id/enroll', protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        status: 'error',
        message: 'Course not found'
      });
    }

    // Check if already enrolled
    const alreadyEnrolled = course.enrolledStudents.some(
      student => student.user.toString() === req.user.id
    );

    if (alreadyEnrolled) {
      return res.status(400).json({
        status: 'error',
        message: 'Already enrolled in this course'
      });
    }

    course.enrolledStudents.push({
      user: req.user.id,
      enrolledAt: Date.now(),
      progress: 0,
      completedLessons: []
    });

    await course.save();

    res.json({
      status: 'success',
      message: 'Successfully enrolled in course',
      data: { course }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   PUT /api/courses/:id/progress
// @desc    Update course progress
// @access  Private
router.put('/:id/progress', protect, async (req, res) => {
  try {
    const { lessonNumber, completed } = req.body;
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        status: 'error',
        message: 'Course not found'
      });
    }

    const enrollment = course.enrolledStudents.find(
      student => student.user.toString() === req.user.id
    );

    if (!enrollment) {
      return res.status(400).json({
        status: 'error',
        message: 'Not enrolled in this course'
      });
    }

    if (completed && !enrollment.completedLessons.includes(lessonNumber)) {
      enrollment.completedLessons.push(lessonNumber);
      enrollment.progress = (enrollment.completedLessons.length / course.lessons.length) * 100;
      
      if (enrollment.progress === 100) {
        enrollment.completed = true;
        enrollment.completedAt = Date.now();
      }
    }

    await course.save();

    res.json({
      status: 'success',
      data: { enrollment }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   POST /api/courses/:id/rate
// @desc    Rate a course
// @access  Private
router.post('/:id/rate', protect, async (req, res) => {
  try {
    const { rating, review } = req.body;
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        status: 'error',
        message: 'Course not found'
      });
    }

    // Check if already rated
    const existingRating = course.ratings.find(
      r => r.user.toString() === req.user.id
    );

    if (existingRating) {
      existingRating.rating = rating;
      existingRating.review = review;
    } else {
      course.ratings.push({
        user: req.user.id,
        rating,
        review
      });
    }

    course.calculateAverageRating();
    await course.save();

    res.json({
      status: 'success',
      data: { course }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

export default router;
