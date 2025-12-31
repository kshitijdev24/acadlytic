const express = require('express');
const {
  getGrades,
  getGrade,
  createGrade,
  updateGrade,
  deleteGrade,
  getStudentGrades,
  getCourseGrades,
  calculateGPA
} = require('../controllers/gradeController');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

// GPA route
router
  .route('/gpa/:studentId')
  .get(protect, calculateGPA);

// Student grades route
router
  .route('/student/:studentId')
  .get(protect, getStudentGrades);

// Course grades route
router
  .route('/course/:courseId')
  .get(protect, authorize('admin', 'faculty'), getCourseGrades);

// Main grade routes
router
  .route('/')
  .get(protect, authorize('admin'), getGrades)
  .post(protect, authorize('admin', 'faculty'), createGrade);

router
  .route('/:id')
  .get(protect, getGrade)
  .put(protect, authorize('admin', 'faculty'), updateGrade)
  .delete(protect, authorize('admin'), deleteGrade);

module.exports = router;