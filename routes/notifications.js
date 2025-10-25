import express from 'express';
import Notification from '../models/Notification.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Get my notifications (optionally unread only)
router.get('/', protect, async (req, res) => {
  try {
    const { unread } = req.query;
    const query = { user: req.user.id };
    if (unread === 'true') query.read = false;
    const notifications = await Notification.find(query).sort('-createdAt');
    res.json({ status: 'success', results: notifications.length, data: { notifications } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Mark as read
router.put('/:id/read', protect, async (req, res) => {
  try {
    const notif = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { read: true },
      { new: true }
    );
    if (!notif) return res.status(404).json({ status: 'error', message: 'Notification not found' });
    res.json({ status: 'success', data: { notification: notif } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

export default router;
