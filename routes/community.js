import express from 'express';
import CommunityPost from '../models/CommunityPost.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/community/posts
// @desc    Get all community posts
// @access  Public
router.get('/posts', async (req, res) => {
  try {
    const { category, search, sort } = req.query;
    
    let query = { isHidden: false };
    
    if (category) query.category = category;
    if (search) {
      query.$text = { $search: search };
    }

    let sortOption = '-createdAt';
    if (sort === 'popular') sortOption = '-likes -views';
    if (sort === 'oldest') sortOption = 'createdAt';

    const posts = await CommunityPost.find(query)
      .populate('author', 'firstName lastName avatar businessName')
      .populate('comments.user', 'firstName lastName avatar')
      .sort(sortOption)
      .limit(50);

    res.json({
      status: 'success',
      results: posts.length,
      data: { posts }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/community/posts/:id
// @desc    Get single post
// @access  Public
router.get('/posts/:id', async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id)
      .populate('author', 'firstName lastName avatar businessName bio')
      .populate('comments.user', 'firstName lastName avatar');

    if (!post) {
      return res.status(404).json({
        status: 'error',
        message: 'Post not found'
      });
    }

    // Increment views
    post.views += 1;
    await post.save();

    res.json({
      status: 'success',
      data: { post }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   POST /api/community/posts
// @desc    Create a post
// @access  Private
router.post('/posts', protect, async (req, res) => {
  try {
    const postData = {
      ...req.body,
      author: req.user.id
    };

    const post = await CommunityPost.create(postData);
    await post.populate('author', 'firstName lastName avatar businessName');

    res.status(201).json({
      status: 'success',
      data: { post }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   POST /api/community/posts/:id/like
// @desc    Like/Unlike a post
// @access  Private
router.post('/posts/:id/like', protect, async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        status: 'error',
        message: 'Post not found'
      });
    }

    const likeIndex = post.likes.indexOf(req.user.id);

    if (likeIndex > -1) {
      // Unlike
      post.likes.splice(likeIndex, 1);
    } else {
      // Like
      post.likes.push(req.user.id);
    }

    await post.save();

    res.json({
      status: 'success',
      data: { 
        likes: post.likes.length,
        isLiked: likeIndex === -1
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   POST /api/community/posts/:id/comments
// @desc    Add a comment
// @access  Private
router.post('/posts/:id/comments', protect, async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        status: 'error',
        message: 'Post not found'
      });
    }

    post.comments.push({
      user: req.user.id,
      content: req.body.content
    });

    await post.save();
    await post.populate('comments.user', 'firstName lastName avatar');

    res.status(201).json({
      status: 'success',
      data: { 
        comment: post.comments[post.comments.length - 1]
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   DELETE /api/community/posts/:id
// @desc    Delete a post
// @access  Private
router.delete('/posts/:id', protect, async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        status: 'error',
        message: 'Post not found'
      });
    }

    // Check if user is the author
    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to delete this post'
      });
    }

    await post.deleteOne();

    res.json({
      status: 'success',
      message: 'Post deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

export default router;
