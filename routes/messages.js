import express from 'express';
import { protect } from '../middleware/auth.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

const router = express.Router();

// Get conversation between two users
router.get('/conversation/:userId', protect, async (req, res) => {
  try {
    const { userId } = req.params;
    const conversationId = Message.getConversationId(req.user.id, userId);

    const messages = await Message.find({ conversationId })
      .populate('sender', 'firstName lastName avatar')
      .populate('receiver', 'firstName lastName avatar')
      .sort({ createdAt: 1 })
      .lean();

    // Mark messages as read (where current user is receiver)
    await Message.updateMany(
      { conversationId, receiver: req.user.id, read: false },
      { read: true }
    );

    res.json({
      status: 'success',
      data: { messages }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Send a message
router.post('/', protect, async (req, res) => {
  try {
    const { receiverId, text, sessionId } = req.body;

    if (!receiverId || !text) {
      return res.status(400).json({
        status: 'error',
        message: 'Receiver and message text are required'
      });
    }

    // Verify receiver exists
    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({
        status: 'error',
        message: 'Receiver not found'
      });
    }

    const conversationId = Message.getConversationId(req.user.id, receiverId);

    const message = await Message.create({
      sender: req.user.id,
      receiver: receiverId,
      text,
      conversationId,
      sessionId: sessionId || null
    });

    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'firstName lastName avatar')
      .populate('receiver', 'firstName lastName avatar')
      .lean();

    // Create notification for receiver
    await Notification.create({
      user: receiverId,
      type: 'message',
      message: `New message from ${req.user.firstName} ${req.user.lastName}`,
      meta: { 
        senderId: req.user.id,
        messageId: message._id,
        conversationId 
      }
    });

    res.status(201).json({
      status: 'success',
      data: { message: populatedMessage }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Get all conversations for current user
router.get('/conversations', protect, async (req, res) => {
  try {
    // Get all messages where user is sender or receiver
    const messages = await Message.find({
      $or: [
        { sender: req.user.id },
        { receiver: req.user.id }
      ]
    })
      .populate('sender', 'firstName lastName avatar')
      .populate('receiver', 'firstName lastName avatar')
      .sort({ createdAt: -1 })
      .lean();

    // Group by conversation and get latest message for each
    const conversationsMap = new Map();
    
    messages.forEach(msg => {
      const conversationId = msg.conversationId;
      if (!conversationsMap.has(conversationId)) {
        const otherUser = msg.sender._id.toString() === req.user.id 
          ? msg.receiver 
          : msg.sender;
        
        conversationsMap.set(conversationId, {
          conversationId,
          otherUser,
          latestMessage: msg,
          unreadCount: 0
        });
      }
      
      // Count unread messages
      if (msg.receiver._id.toString() === req.user.id && !msg.read) {
        conversationsMap.get(conversationId).unreadCount++;
      }
    });

    const conversations = Array.from(conversationsMap.values());

    res.json({
      status: 'success',
      data: { conversations }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Get unread message count
router.get('/unread-count', protect, async (req, res) => {
  try {
    const count = await Message.countDocuments({
      receiver: req.user.id,
      read: false
    });

    res.json({
      status: 'success',
      data: { count }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

export default router;
