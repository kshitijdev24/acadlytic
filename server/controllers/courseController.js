const Course = require('../models/Course');

// @desc    Get all courses
// @route   GET /api/courses
// @access  Public
exports.getCourses = async (req, res, next) => {
  try {
    // Copy req.query to build query object
    const reqQuery = { ...req.query };

    // Fields to exclude from filtering
    const removeFields = ['select', 'sort', 'page', 'limit'];
    removeFields.forEach(param => delete reqQuery[param]);

    // Create query string and operators ($gt, $gte, etc)
    let queryStr = JSON.stringify(reqQuery);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

    // Finding resource
    let query = Course.find(JSON.parse(queryStr));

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
      query = query.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Course.countDocuments(JSON.parse(queryStr));

    query = query.skip(startIndex).limit(limit);

    // Populate instructor
    query = query.populate({
      path: 'instructor',
      select: 'name email'
    });

    // Executing query
    const courses = await query;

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
      count: courses.length,
      pagination,
      data: courses
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Public
exports.getCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).populate({
      path: 'instructor',
      select: 'name email'
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        error: `Course not found with id of ${req.params.id}`
      });
    }

    res.status(200).json({
      success: true,
      data: course
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Create new course
// @route   POST /api/courses
// @access  Private (Admin/Faculty)
exports.createCourse = async (req, res, next) => {
  try {
    // Add instructor from logged in user if not provided
    if (!req.body.instructor) {
      req.body.instructor = req.user.id;
    }

    // Check if user is admin or the instructor
    if (req.user.role !== 'admin' && req.body.instructor.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to create this course'
      });
    }

    const course = await Course.create(req.body);

    res.status(201).json({
      success: true,
      data: course
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private (Admin/Faculty)
exports.updateCourse = async (req, res, next) => {
  try {
    let course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        error: `Course not found with id of ${req.params.id}`
      });
    }

    // Make sure user is course instructor or admin
    if (req.user.role !== 'admin' && course.instructor.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to update this course'
      });
    }

    course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: course
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private (Admin/Faculty)
exports.deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        error: `Course not found with id of ${req.params.id}`
      });
    }

    // Make sure user is course instructor or admin
    if (req.user.role !== 'admin' && course.instructor.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to delete this course'
      });
    }

    await course.remove();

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

// @desc    Enroll student in course
// @route   POST /api/courses/:id/enroll
// @access  Private (Admin/Faculty)
exports.enrollStudent = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        error: `Course not found with id of ${req.params.id}`
      });
    }

    // Make sure user is course instructor or admin
    if (req.user.role !== 'admin' && course.instructor.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to enroll students in this course'
      });
    }

    // Check if student ID is provided
    if (!req.body.studentId) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a student ID'
      });
    }

    // Check if student is already enrolled
    if (course.students.includes(req.body.studentId)) {
      return res.status(400).json({
        success: false,
        error: 'Student is already enrolled in this course'
      });
    }

    // Add student to course
    course.students.push(req.body.studentId);
    await course.save();

    // Create notification for the student
    try {
      const notificationHelper = require('../utils/notificationHelper');
      await notificationHelper.createEnrollmentNotification(course, req.body.studentId);
    } catch (err) {
      console.error('Error creating enrollment notification:', err);
      // Continue even if notification creation fails
    }

    res.status(200).json({
      success: true,
      data: course
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Unenroll student from course
// @route   DELETE /api/courses/:id/enroll/:studentId
// @access  Private (Admin/Faculty)
exports.unenrollStudent = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        error: `Course not found with id of ${req.params.id}`
      });
    }

    // Make sure user is course instructor or admin
    if (req.user.role !== 'admin' && course.instructor.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to unenroll students from this course'
      });
    }

    // Check if student is enrolled
    if (!course.students.includes(req.params.studentId)) {
      return res.status(400).json({
        success: false,
        error: 'Student is not enrolled in this course'
      });
    }

    // Remove student from course
    course.students = course.students.filter(
      student => student.toString() !== req.params.studentId
    );
    
    await course.save();

    res.status(200).json({
      success: true,
      data: course
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Get courses for a specific student
// @route   GET /api/courses/student/:studentId
// @access  Private
exports.getStudentCourses = async (req, res, next) => {
  try {
    // Check if user is admin, the student, or an instructor of the student's courses
    if (req.user.role !== 'admin' && req.user.id !== req.params.studentId) {
      // Allow instructors to see their students' courses
      const instructorCourses = await Course.find({ instructor: req.user.id });
      const instructorStudents = instructorCourses.flatMap(course => course.students.map(s => s.toString()));
      
      if (!instructorStudents.includes(req.params.studentId)) {
        return res.status(401).json({
          success: false,
          error: 'Not authorized to view these courses'
        });
      }
    }

    const courses = await Course.find({ students: req.params.studentId })
      .populate({
        path: 'instructor',
        select: 'name email'
      });

    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};