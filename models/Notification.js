import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['mentorship_request','mentorship_offer','mentorship_accepted','connection_request','connection_accepted'], required: true },
  message: { type: String, required: true },
  meta: { type: Object },
  read: { type: Boolean, default: false },
}, { timestamps: true });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
