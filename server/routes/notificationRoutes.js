const express = require('express');
const {
  getNotifications,
  getNotification,
  createNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteReadNotifications
} = require('../controllers/notificationController');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

// Apply protect middleware to all routes
router.use(protect);

// Mark all as read route
router.route('/read-all').put(markAllAsRead);

// Delete all read notifications
router.route('/read').delete(deleteReadNotifications);

// Main notification routes
router
  .route('/')
  .get(getNotifications)
  .post(authorize('admin', 'faculty'), createNotification);

// Single notification routes
router
  .route('/:id')
  .get(getNotification)
  .delete(deleteNotification);

// Mark as read route
router.route('/:id/read').put(markAsRead);

module.exports = router;