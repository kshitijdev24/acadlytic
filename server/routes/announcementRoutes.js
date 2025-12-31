const express = require('express');
const {
  getAnnouncements,
  getAnnouncement,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  getCourseAnnouncements
} = require('../controllers/announcementController');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

// Course announcements route
router
  .route('/course/:courseId')
  .get(protect, getCourseAnnouncements);

// Main announcement routes
router
  .route('/')
  .get(protect, getAnnouncements)
  .post(protect, authorize('admin', 'faculty'), createAnnouncement);

router
  .route('/:id')
  .get(protect, getAnnouncement)
  .put(protect, authorize('admin', 'faculty'), updateAnnouncement)
  .delete(protect, authorize('admin', 'faculty'), deleteAnnouncement);

module.exports = router;