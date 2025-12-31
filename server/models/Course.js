const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a course title'],
    trim: true,
    maxlength: [100, 'Course title cannot be more than 100 characters']
  },
  code: {
    type: String,
    required: [true, 'Please add a course code'],
    unique: true,
    trim: true,
    maxlength: [20, 'Course code cannot be more than 20 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a course description'],
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  credits: {
    type: Number,
    required: [true, 'Please add credit hours'],
    min: [1, 'Credits must be at least 1']
  },
  department: {
    type: String,
    required: [true, 'Please add a department'],
    trim: true
  },
  instructor: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'Please add an instructor']
  },
  students: [{
    type: mongoose.Schema.ObjectId,
    ref: 'User'
  }],
  semester: {
    type: String,
    required: [true, 'Please specify the semester'],
    enum: ['Fall', 'Spring', 'Summer']
  },
  year: {
    type: Number,
    required: [true, 'Please specify the year'],
    min: [2020, 'Year must be 2020 or later']
  },
  startDate: {
    type: Date,
    required: [true, 'Please add a start date']
  },
  endDate: {
    type: Date,
    required: [true, 'Please add an end date']
  },
  schedule: [{
    day: {
      type: String,
      required: [true, 'Please specify the day'],
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    },
    startTime: {
      type: String,
      required: [true, 'Please specify the start time']
    },
    endTime: {
      type: String,
      required: [true, 'Please specify the end time']
    },
    location: {
      type: String,
      required: [true, 'Please specify the location']
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create index for course code
CourseSchema.index({ code: 1 });

// Create compound index for semester and year
CourseSchema.index({ semester: 1, year: 1 });

// Create index for department
CourseSchema.index({ department: 1 });

// Create index for instructor
CourseSchema.index({ instructor: 1 });

module.exports = mongoose.model('Course', CourseSchema);