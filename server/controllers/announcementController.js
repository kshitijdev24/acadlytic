const Announcement = require('../models/Announcement');
const Course = require('../models/Course');

// @desc    Get all announcements
// @route   GET /api/announcements
// @access  Private
exports.getAnnouncements = async (req, res, next) => {
  try {
    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit'];
    removeFields.forEach(param => delete reqQuery[param]);

    // Create query string
    let queryStr = JSON.stringify(reqQuery);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);
    let queryObj = JSON.parse(queryStr);

    // Filter announcements based on user role
    if (req.user.role === 'student') {
      // Students can see announcements targeted to 'all' or 'students'
      queryObj.targetAudience = { $in: ['all', 'students'] };
      
      // Students can only see announcements for courses they're enrolled in
      if (queryObj.course) {
        // If a specific course is requested, check enrollment
        const course = await Course.findById(queryObj.course);
        if (!course || !course.students.includes(req.user.id)) {
          return res.status(403).json({
            success: false,
            error: 'Not authorized to view announcements for this course'
          });
        }
      } else {
        // Get all courses the student is enrolled in
        const courses = await Course.find({ students: req.user.id });
        const courseIds = courses.map(course => course._id);
        
        // Show general announcements (no course) or announcements for enrolled courses
        queryObj.$or = [
          { course: { $in: courseIds } },
          { course: null }
        ];
      }
    } else if (req.user.role === 'faculty') {
      // Faculty can see announcements targeted to 'all' or 'faculty'
      queryObj.targetAudience = { $in: ['all', 'faculty'] };
      
      // Faculty can see announcements for courses they teach
      if (queryObj.course) {
        // If a specific course is requested, check if they're the instructor
        const course = await Course.findById(queryObj.course);
        if (!course || course.instructor.toString() !== req.user.id) {
          return res.status(403).json({
            success: false,
            error: 'Not authorized to view announcements for this course'
          });
        }
      } else {
        // Get all courses the faculty teaches
        const courses = await Course.find({ instructor: req.user.id });
        const courseIds = courses.map(course => course._id);
        
        // Show general announcements (no course) or announcements for taught courses
        queryObj.$or = [
          { course: { $in: courseIds } },
          { course: null }
        ];
      }
    }
    // Admin can see all announcements

    // Only show active announcements unless explicitly requested
    if (queryObj.isActive === undefined) {
      queryObj.isActive = true;
    }

    // Finding resource
    let query = Announcement.find(queryObj);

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
    const total = await Announcement.countDocuments(queryObj);

    query = query.skip(startIndex).limit(limit);

    // Populate
    query = query.populate([
      {
        path: 'author',
        select: 'name'
      },
      {
        path: 'course',
        select: 'title code'
      }
    ]);

    // Execute query
    const announcements = await query;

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
      count: announcements.length,
      pagination,
      data: announcements
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Get single announcement
// @route   GET /api/announcements/:id
// @access  Private
exports.getAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id).populate([
      {
        path: 'author',
        select: 'name'
      },
      {
        path: 'course',
        select: 'title code'
      }
    ]);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        error: `Announcement not found with id of ${req.params.id}`
      });
    }

    // Check if user has permission to view this announcement
    if (req.user.role !== 'admin') {
      // Check target audience
      if (announcement.targetAudience !== 'all' && 
          announcement.targetAudience !== req.user.role && 
          !(announcement.targetAudience === 'faculty' && req.user.role === 'admin')) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to view this announcement'
        });
      }

      // Check course access if announcement is course-specific
      if (announcement.course) {
        const course = await Course.findById(announcement.course);
        
        if (req.user.role === 'student' && !course.students.includes(req.user.id)) {
          return res.status(403).json({
            success: false,
            error: 'Not authorized to view this announcement'
          });
        }
        
        if (req.user.role === 'faculty' && course.instructor.toString() !== req.user.id) {
          return res.status(403).json({
            success: false,
            error: 'Not authorized to view this announcement'
          });
        }
      }
    }

    // Add user to views if not already viewed
    const alreadyViewed = announcement.views.some(
      view => view.user.toString() === req.user.id
    );

    if (!alreadyViewed) {
      announcement.views.push({
        user: req.user.id,
        viewedAt: Date.now()
      });
      await announcement.save();
    }

    res.status(200).json({
      success: true,
      data: announcement
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Create new announcement
// @route   POST /api/announcements
// @access  Private (Admin/Faculty)
exports.createAnnouncement = async (req, res, next) => {
  try {
    // Add user as author
    req.body.author = req.user.id;

    // Check if course exists if provided
    let course;
    let recipientIds = [];
    
    if (req.body.course) {
      course = await Course.findById(req.body.course);
      
      if (!course) {
        return res.status(404).json({
          success: false,
          error: `Course not found with id of ${req.body.course}`
        });
      }

      // Check if user is admin or the course instructor
      if (req.user.role !== 'admin' && course.instructor.toString() !== req.user.id) {
        return res.status(401).json({
          success: false,
          error: 'Not authorized to create announcements for this course'
        });
      }
      
      // Collect student IDs for notifications
      if (course.students && course.students.length > 0) {
        recipientIds = [...course.students];
      }
    } else {
      // Only admin can create general announcements
      if (req.user.role !== 'admin') {
        return res.status(401).json({
          success: false,
          error: 'Not authorized to create general announcements'
        });
      }
      
      // For non-course announcements, get recipients based on target audience
      if (req.body.targetAudience) {
        const User = require('../models/User');
        if (req.body.targetAudience === 'all') {
          const users = await User.find({}).select('_id');
          recipientIds = users.map(user => user._id);
        } else if (['students', 'faculty'].includes(req.body.targetAudience)) {
          const users = await User.find({ role: req.body.targetAudience }).select('_id');
          recipientIds = users.map(user => user._id);
        }
      }
    }

    const announcement = await Announcement.create(req.body);

    // Create notifications for recipients
    if (recipientIds.length > 0) {
      try {
        const notificationHelper = require('../utils/notificationHelper');
        await notificationHelper.createAnnouncementNotifications(announcement, recipientIds);
      } catch (err) {
        console.error('Error creating announcement notifications:', err);
        // Continue even if notification creation fails
      }
    }

    res.status(201).json({
      success: true,
      data: announcement
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Update announcement
// @route   PUT /api/announcements/:id
// @access  Private (Admin/Faculty)
exports.updateAnnouncement = async (req, res, next) => {
  try {
    let announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        error: `Announcement not found with id of ${req.params.id}`
      });
    }

    // Check if user is admin or the announcement author
    if (req.user.role !== 'admin' && announcement.author.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to update this announcement'
      });
    }

    // Prevent changing author
    if (req.body.author) {
      delete req.body.author;
    }

    // Prevent changing views
    if (req.body.views) {
      delete req.body.views;
    }

    announcement = await Announcement.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: announcement
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Delete announcement
// @route   DELETE /api/announcements/:id
// @access  Private (Admin/Faculty)
exports.deleteAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        error: `Announcement not found with id of ${req.params.id}`
      });
    }

    // Check if user is admin or the announcement author
    if (req.user.role !== 'admin' && announcement.author.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to delete this announcement'
      });
    }

    await announcement.remove();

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

// @desc    Get course announcements
// @route   GET /api/announcements/course/:courseId
// @access  Private
exports.getCourseAnnouncements = async (req, res, next) => {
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

    // Check if user has access to this course
    if (req.user.role !== 'admin') {
      if (req.user.role === 'student' && !course.students.includes(req.user.id)) {
        return res.status(403).json({
          success: false,
          error: 'Not enrolled in this course'
        });
      }
      
      if (req.user.role === 'faculty' && course.instructor.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: 'Not teaching this course'
        });
      }
    }

    // Build query
    const query = {
      course: courseId,
      isActive: true
    };

    // Filter by target audience
    if (req.user.role === 'student') {
      query.targetAudience = { $in: ['all', 'students'] };
    } else if (req.user.role === 'faculty') {
      query.targetAudience = { $in: ['all', 'faculty'] };
    }

    const announcements = await Announcement.find(query)
      .populate({
        path: 'author',
        select: 'name'
      })
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: announcements.length,
      data: announcements
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};