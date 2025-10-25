import express from 'express';
import { protect } from '../middleware/auth.js';
import Connection from '../models/Connection.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

const router = express.Router();

// Create a connection request (requester -> target)
router.post('/', protect, async (req, res) => {
  try {
    const { targetUserId } = req.body;

    if (!targetUserId || targetUserId === req.user.id) {
      return res.status(400).json({ status: 'error', message: 'Invalid target user' });
    }

    // Ensure target exists
    const target = await User.findById(targetUserId);
    if (!target) return res.status(404).json({ status: 'error', message: 'Target user not found' });

    // Get requester details
    const requester = await User.findById(req.user.id);

    const conn = await Connection.findOneAndUpdate(
      { requester: req.user.id, target: targetUserId },
      { $setOnInsert: { status: 'pending' } },
      { upsert: true, new: true }
    );

    // Notify target with requester's name
    await Notification.create({
      user: targetUserId,
      type: 'connection_request',
      message: `${requester.firstName} ${requester.lastName} sent you a connection request`,
      meta: { 
        connectionId: conn._id, 
        requesterId: req.user.id,
        requesterName: `${requester.firstName} ${requester.lastName}`,
        requesterRole: requester.role
      }
    });

    res.status(201).json({ status: 'success', data: { connection: conn } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Update a connection (accept/decline) by target user
router.put('/:id', protect, async (req, res) => {
  try {
    const { status } = req.body; // accepted | declined
    if (!['accepted','declined'].includes(status)) {
      return res.status(400).json({ status: 'error', message: 'Invalid status' });
    }

    const conn = await Connection.findById(req.params.id);
    if (!conn) return res.status(404).json({ status: 'error', message: 'Connection not found' });

    if (conn.target.toString() !== req.user.id) {
      return res.status(403).json({ status: 'error', message: 'Not authorized' });
    }

    conn.status = status;
    await conn.save();

    // Get accepter/decliner details
    const accepter = await User.findById(req.user.id);

    // Notify requester with accepter's name
    await Notification.create({
      user: conn.requester,
      type: status === 'accepted' ? 'connection_accepted' : 'connection_declined',
      message: status === 'accepted' 
        ? `${accepter.firstName} ${accepter.lastName} accepted your connection request` 
        : `${accepter.firstName} ${accepter.lastName} declined your connection request`,
      meta: { 
        connectionId: conn._id,
        accepterId: req.user.id,
        accepterName: `${accepter.firstName} ${accepter.lastName}`,
        accepterRole: accepter.role
      }
    });

    res.json({ status: 'success', data: { connection: conn } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Get my connections (as requester or target)
router.get('/my', protect, async (req, res) => {
  try {
    const cons = await Connection.find({
      $or: [{ requester: req.user.id }, { target: req.user.id }]
    }).sort('-createdAt');

    res.json({ status: 'success', results: cons.length, data: { connections: cons } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

export default router;
