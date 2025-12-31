const Grade = require('../models/Grade');
const Course = require('../models/Course');
const User = require('../models/User');

// @desc    Get all grades
// @route   GET /api/grades
// @access  Private (Admin)
exports.getGrades = async (req, res, next) => {
  try {
    // Only admin can see all grades
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access all grades'
      });
    }

    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit'];
    removeFields.forEach(param => delete reqQuery[param]);

    // Create query string
    let queryStr = JSON.stringify(reqQuery);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

    // Finding resource
    let query = Grade.find(JSON.parse(queryStr));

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
      query = query.sort('-issuedAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Grade.countDocuments(JSON.parse(queryStr));

    query = query.skip(startIndex).limit(limit);

    // Populate
    query = query.populate([
      {
        path: 'student',
        select: 'name email studentId'
      },
      {
        path: 'course',
        select: 'title code credits'
      },
      {
        path: 'issuedBy',
        select: 'name'
      }
    ]);

    // Execute query
    const grades = await query;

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
      count: grades.length,
      pagination,
      data: grades
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Get student grades
// @route   GET /api/grades/student/:studentId
// @access  Private
exports.getStudentGrades = async (req, res, next) => {
  try {
    const studentId = req.params.studentId;

    // Check if user is admin, the student, or an instructor of the student's courses
    if (req.user.role !== 'admin' && req.user.id !== studentId) {
      // Allow instructors to see their students' grades
      const instructorCourses = await Course.find({ instructor: req.user.id });
      const instructorStudents = instructorCourses.flatMap(course => course.students.map(s => s.toString()));
      
      if (!instructorStudents.includes(studentId)) {
        return res.status(401).json({
          success: false,
          error: 'Not authorized to view these grades'
        });
      }
    }

    // Get query parameters
    const { semester, year, course } = req.query;
    
    // Build query
    const query = { student: studentId };
    if (semester) query.semester = semester;
    if (year) query.year = parseInt(year);
    if (course) query.course = course;

    const grades = await Grade.find(query)
      .populate([
        {
          path: 'course',
          select: 'title code credits'
        },
        {
          path: 'issuedBy',
          select: 'name'
        }
      ])
      .sort({ year: -1, semester: 1 });

    // Calculate GPA
    const gpaData = await Grade.calculateGPA(studentId, semester, year ? parseInt(year) : null);

    res.status(200).json({
      success: true,
      count: grades.length,
      gpa: gpaData,
      data: grades
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Get course grades
// @route   GET /api/grades/course/:courseId
// @access  Private (Admin/Faculty)
exports.getCourseGrades = async (req, res, next) => {
  try {
    const courseId = req.params.courseId;

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        error: `Course not found with id of ${courseId}`
      });
    }

    // Check if user is admin or the course instructor
    if (req.user.role !== 'admin' && course.instructor.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to view grades for this course'
      });
    }

    const grades = await Grade.find({ course: courseId })
      .populate({
        path: 'student',
        select: 'name email studentId'
      })
      .sort('student');

    // Calculate statistics
    const stats = calculateGradeStats(grades);

    res.status(200).json({
      success: true,
      count: grades.length,
      stats,
      data: grades
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Get single grade
// @route   GET /api/grades/:id
// @access  Private
exports.getGrade = async (req, res, next) => {
  try {
    const grade = await Grade.findById(req.params.id)
      .populate([
        {
          path: 'student',
          select: 'name email studentId'
        },
        {
          path: 'course',
          select: 'title code credits'
        },
        {
          path: 'issuedBy',
          select: 'name'
        }
      ]);

    if (!grade) {
      return res.status(404).json({
        success: false,
        error: `Grade not found with id of ${req.params.id}`
      });
    }

    // Check if user is admin, the student, or the course instructor
    if (req.user.role !== 'admin' && 
        req.user.id !== grade.student._id.toString() && 
        req.user.id !== grade.issuedBy._id.toString()) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to view this grade'
      });
    }

    res.status(200).json({
      success: true,
      data: grade
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Create grade
// @route   POST /api/grades
// @access  Private (Admin/Faculty)
exports.createGrade = async (req, res, next) => {
  try {
    // Add issuer from logged in user
    req.body.issuedBy = req.user.id;

    // Check if student exists
    const student = await User.findById(req.body.student);
    if (!student || student.role !== 'student') {
      return res.status(404).json({
        success: false,
        error: 'Student not found'
      });
    }

    // Check if course exists
    const course = await Course.findById(req.body.course);
    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'Course not found'
      });
    }

    // Check if user is admin or the course instructor
    if (req.user.role !== 'admin' && course.instructor.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to create grades for this course'
      });
    }

    // Check if student is enrolled in the course
    if (!course.students.includes(req.body.student)) {
      return res.status(400).json({
        success: false,
        error: 'Student is not enrolled in this course'
      });
    }

    // Check if grade already exists for this student and course
    const existingGrade = await Grade.findOne({
      student: req.body.student,
      course: req.body.course
    });

    if (existingGrade) {
      return res.status(400).json({
        success: false,
        error: 'Grade already exists for this student and course'
      });
    }

    const grade = await Grade.create(req.body);

    // Create notification for the student
    try {
      const notificationHelper = require('../utils/notificationHelper');
      await notificationHelper.createGradeNotification(grade, req.body.student);
    } catch (err) {
      console.error('Error creating grade notification:', err);
      // Continue even if notification creation fails
    }

    res.status(201).json({
      success: true,
      data: grade
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Update grade
// @route   PUT /api/grades/:id
// @access  Private (Admin/Faculty)
exports.updateGrade = async (req, res, next) => {
  try {
    let grade = await Grade.findById(req.params.id);

    if (!grade) {
      return res.status(404).json({
        success: false,
        error: `Grade not found with id of ${req.params.id}`
      });
    }

    // Get course to check permissions
    const course = await Course.findById(grade.course);

    // Check if user is admin or the course instructor
    if (req.user.role !== 'admin' && course.instructor.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to update this grade'
      });
    }

    // Prevent changing student or course
    if (req.body.student || req.body.course) {
      return res.status(400).json({
        success: false,
        error: 'Cannot change student or course for an existing grade'
      });
    }

    // Update lastModified date
    req.body.lastModified = Date.now();

    grade = await Grade.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: grade
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Delete grade
// @route   DELETE /api/grades/:id
// @access  Private (Admin only)
exports.deleteGrade = async (req, res, next) => {
  try {
    // Only admin can delete grades
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete grades'
      });
    }

    const grade = await Grade.findById(req.params.id);

    if (!grade) {
      return res.status(404).json({
        success: false,
        error: `Grade not found with id of ${req.params.id}`
      });
    }

    await grade.remove();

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

// @desc    Calculate GPA
// @route   GET /api/grades/gpa/:studentId
// @access  Private
exports.calculateGPA = async (req, res, next) => {
  try {
    const studentId = req.params.studentId;

    // Check if user is admin, the student, or an instructor of the student's courses
    if (req.user.role !== 'admin' && req.user.id !== studentId) {
      // Allow instructors to see their students' GPA
      const instructorCourses = await Course.find({ instructor: req.user.id });
      const instructorStudents = instructorCourses.flatMap(course => course.students.map(s => s.toString()));
      
      if (!instructorStudents.includes(studentId)) {
        return res.status(401).json({
          success: false,
          error: 'Not authorized to view this GPA'
        });
      }
    }

    // Get query parameters
    const { semester, year } = req.query;
    
    // Calculate GPA
    const gpaData = await Grade.calculateGPA(studentId, semester, year ? parseInt(year) : null);

    res.status(200).json({
      success: true,
      data: gpaData
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// Helper function to calculate grade statistics
function calculateGradeStats(grades) {
  if (!grades || grades.length === 0) {
    return {
      average: 0,
      median: 0,
      highest: 0,
      lowest: 0,
      distribution: {}
    };
  }

  // Filter out grades without grade points (W, I)
  const validGrades = grades.filter(grade => grade.gradePoints !== null);
  
  if (validGrades.length === 0) {
    return {
      average: 0,
      median: 0,
      highest: 0,
      lowest: 0,
      distribution: {}
    };
  }

  // Calculate average
  const sum = validGrades.reduce((acc, grade) => acc + grade.gradePoints, 0);
  const average = (sum / validGrades.length).toFixed(2);

  // Calculate median
  const sortedGradePoints = [...validGrades].map(g => g.gradePoints).sort((a, b) => a - b);
  const middle = Math.floor(sortedGradePoints.length / 2);
  const median = sortedGradePoints.length % 2 === 0
    ? ((sortedGradePoints[middle - 1] + sortedGradePoints[middle]) / 2).toFixed(2)
    : sortedGradePoints[middle].toFixed(2);

  // Get highest and lowest
  const highest = Math.max(...sortedGradePoints).toFixed(2);
  const lowest = Math.min(...sortedGradePoints).toFixed(2);

  // Calculate distribution
  const distribution = {};
  grades.forEach(grade => {
    if (!distribution[grade.letterGrade]) {
      distribution[grade.letterGrade] = 0;
    }
    distribution[grade.letterGrade]++;
  });

  return {
    average: parseFloat(average),
    median: parseFloat(median),
    highest: parseFloat(highest),
    lowest: parseFloat(lowest),
    distribution
  };
}