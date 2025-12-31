const express = require('express');
const {
  getCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollStudent,
  unenrollStudent,
  getStudentCourses
} = require('../controllers/courseController');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

// Route for student courses
router
  .route('/student/:studentId')
  .get(protect, getStudentCourses);

// Enrollment routes
router
  .route('/:id/enroll')
  .post(protect, authorize('admin', 'faculty'), enrollStudent);

router
  .route('/:id/enroll/:studentId')
  .delete(protect, authorize('admin', 'faculty'), unenrollStudent);

// Main course routes
router
  .route('/')
  .get(getCourses)
  .post(protect, authorize('admin', 'faculty'), createCourse);

router
  .route('/:id')
  .get(getCourse)
  .put(protect, authorize('admin', 'faculty'), updateCourse)
  .delete(protect, authorize('admin', 'faculty'), deleteCourse);

module.exports = router;