const Assignment = require('../models/Assignment');
const Course = require('../models/Course');

// @desc    Get all assignments
// @route   GET /api/assignments
// @access  Private
exports.getAssignments = async (req, res, next) => {
  try {
    let query;

    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit'];
    removeFields.forEach(param => delete reqQuery[param]);

    // Create query string
    let queryStr = JSON.stringify(reqQuery);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

    // Finding resource
    query = Assignment.find(JSON.parse(queryStr));

    // Select Fields
    if (req.query.select) {
      const fields = req.query.select.split(',').join(' ');
      query = query.select(fields);
    }

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-dueDate');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Assignment.countDocuments(JSON.parse(queryStr));

    query = query.skip(startIndex).limit(limit);

    // Populate
    query = query.populate([
      {
        path: 'course',
        select: 'title code'
      },
      {
        path: 'createdBy',
        select: 'name'
      }
    ]);

    // Execute query
    const assignments = await query;

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }

    res.status(200).json({
      success: true,
      count: assignments.length,
      pagination,
      data: assignments
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Get single assignment
// @route   GET /api/assignments/:id
// @access  Private
exports.getAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id).populate([
      {
        path: 'course',
        select: 'title code instructor'
      },
      {
        path: 'createdBy',
        select: 'name'
      },
      {
        path: 'submissions.student',
        select: 'name email'
      }
    ]);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        error: `Assignment not found with id of ${req.params.id}`
      });
    }

    res.status(200).json({
      success: true,
      data: assignment
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Create new assignment
// @route   POST /api/assignments
// @access  Private (Admin/Faculty)
exports.createAssignment = async (req, res, next) => {
  try {
    // Add user to req.body
    req.body.createdBy = req.user.id;

    // Check if course exists
    const course = await Course.findById(req.body.course);

    if (!course) {
      return res.status(404).json({
        success: false,
        error: `Course not found with id of ${req.body.course}`
      });
    }

    // Make sure user is course instructor or admin
    if (req.user.role !== 'admin' && course.instructor.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to add assignment to this course'
      });
    }

    const assignment = await Assignment.create(req.body);

    // Create notifications for students in the course
    if (course.students && course.students.length > 0) {
      try {
        const notificationHelper = require('../utils/notificationHelper');
        await notificationHelper.createAssignmentNotifications(assignment, course.students, 'created');
      } catch (err) {
        console.error('Error creating assignment notifications:', err);
        // Continue even if notification creation fails
      }
    }

    res.status(201).json({
      success: true,
      data: assignment
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Update assignment
// @route   PUT /api/assignments/:id
// @access  Private (Admin/Faculty)
exports.updateAssignment = async (req, res, next) => {
  try {
    let assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        error: `Assignment not found with id of ${req.params.id}`
      });
    }

    // Make sure user is assignment creator or admin
    if (req.user.role !== 'admin' && assignment.createdBy.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to update this assignment'
      });
    }

    assignment = await Assignment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: assignment
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Delete assignment
// @route   DELETE /api/assignments/:id
// @access  Private (Admin/Faculty)
exports.deleteAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        error: `Assignment not found with id of ${req.params.id}`
      });
    }

    // Make sure user is assignment creator or admin
    if (req.user.role !== 'admin' && assignment.createdBy.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to delete this assignment'
      });
    }

    await assignment.remove();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Submit assignment
// @route   POST /api/assignments/:id/submit
// @access  Private (Student)
exports.submitAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        error: `Assignment not found with id of ${req.params.id}`
      });
    }

    // Check if student is enrolled in the course
    const course = await Course.findById(assignment.course);
    if (!course.students.includes(req.user.id)) {
      return res.status(401).json({
        success: false,
        error: 'You are not enrolled in this course'
      });
    }

    // Check if student has already submitted
    const existingSubmission = assignment.submissions.find(
      submission => submission.student.toString() === req.user.id
    );

    if (existingSubmission) {
      // Update existing submission
      existingSubmission.files = req.body.files;
      existingSubmission.comments = req.body.comments;
      existingSubmission.submissionDate = Date.now();
      
      // Check if submission is late
      if (new Date() > assignment.dueDate) {
        existingSubmission.status = 'late';
      } else {
        existingSubmission.status = 'submitted';
      }
    } else {
      // Create new submission
      const submission = {
        student: req.user.id,
        files: req.body.files,
        comments: req.body.comments,
        submissionDate: Date.now()
      };

      // Check if submission is late
      if (new Date() > assignment.dueDate) {
        submission.status = 'late';
      }

      assignment.submissions.push(submission);
    }

    await assignment.save();

    res.status(200).json({
      success: true,
      data: assignment
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Grade assignment submission
// @route   PUT /api/assignments/:id/grade/:submissionId
// @access  Private (Admin/Faculty)
exports.gradeSubmission = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        error: `Assignment not found with id of ${req.params.id}`
      });
    }

    // Make sure user is assignment creator or admin
    if (req.user.role !== 'admin' && assignment.createdBy.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to grade this assignment'
      });
    }

    // Find submission
    const submission = assignment.submissions.id(req.params.submissionId);

    if (!submission) {
      return res.status(404).json({
        success: false,
        error: 'Submission not found'
      });
    }

    // Update submission
    submission.grade = req.body.grade;
    submission.feedback = req.body.feedback;
    submission.status = 'graded';

    await assignment.save();

    // Create notification for the student
    try {
      const studentId = submission.student.toString();
      const notificationHelper = require('../utils/notificationHelper');
      await notificationHelper.createNotification({
        recipient: studentId,
        title: `Assignment Graded: ${assignment.title}`,
        message: `Your submission for ${assignment.title} has been graded. Grade: ${req.body.grade}/${assignment.totalPoints}`,
        type: 'assignment',
        relatedResource: {
          resourceType: 'assignment',
          resourceId: assignment._id
        }
      });
    } catch (err) {
      console.error('Error creating grade notification:', err);
      // Continue even if notification creation fails
    }

    res.status(200).json({
      success: true,
      data: assignment
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Get assignments for a student
// @route   GET /api/assignments/student/:studentId
// @access  Private
exports.getStudentAssignments = async (req, res, next) => {
  try {
    // Check if user is admin, the student, or an instructor of the student's courses
    if (req.user.role !== 'admin' && req.user.id !== req.params.studentId) {
      // Allow instructors to see their students' assignments
      const instructorCourses = await Course.find({ instructor: req.user.id });
      const instructorStudents = instructorCourses.flatMap(course => course.students.map(s => s.toString()));
      
      if (!instructorStudents.includes(req.params.studentId)) {
        return res.status(401).json({
          success: false,
          error: 'Not authorized to view these assignments'
        });
      }
    }

    // Get courses the student is enrolled in
    const courses = await Course.find({ students: req.params.studentId });
    const courseIds = courses.map(course => course._id);

    // Get assignments for those courses
    const assignments = await Assignment.find({ course: { $in: courseIds } })
      .populate([
        {
          path: 'course',
          select: 'title code'
        },
        {
          path: 'createdBy',
          select: 'name'
        }
      ]);

    res.status(200).json({
      success: true,
      count: assignments.length,
      data: assignments
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};