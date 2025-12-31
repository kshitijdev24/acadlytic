const express = require('express');
const {
  getAssignments,
  getAssignment,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  submitAssignment,
  gradeSubmission,
  getStudentAssignments
} = require('../controllers/assignmentController');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

// Route for student assignments
router
  .route('/student/:studentId')
  .get(protect, getStudentAssignments);

// Submission routes
router
  .route('/:id/submit')
  .post(protect, authorize('student'), submitAssignment);

// Grading routes
router
  .route('/:id/grade/:submissionId')
  .put(protect, authorize('admin', 'faculty'), gradeSubmission);

// Main assignment routes
router
  .route('/')
  .get(protect, getAssignments)
  .post(protect, authorize('admin', 'faculty'), createAssignment);

router
  .route('/:id')
  .get(protect, getAssignment)
  .put(protect, authorize('admin', 'faculty'), updateAssignment)
  .delete(protect, authorize('admin', 'faculty'), deleteAssignment);

module.exports = router;