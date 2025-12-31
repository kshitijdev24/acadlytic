const mongoose = require('mongoose');

const AssignmentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  course: {
    type: mongoose.Schema.ObjectId,
    ref: 'Course',
    required: [true, 'Please add a course']
  },
  dueDate: {
    type: Date,
    required: [true, 'Please add a due date']
  },
  totalPoints: {
    type: Number,
    required: [true, 'Please add total points'],
    min: [1, 'Total points must be at least 1']
  },
  attachments: [{
    fileName: {
      type: String,
      required: true
    },
    fileUrl: {
      type: String,
      required: true
    },
    fileType: {
      type: String,
      required: true
    },
    uploadDate: {
      type: Date,
      default: Date.now
    }
  }],
  submissions: [{
    student: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true
    },
    submissionDate: {
      type: Date,
      default: Date.now
    },
    files: [{
      fileName: {
        type: String,
        required: true
      },
      fileUrl: {
        type: String,
        required: true
      },
      fileType: {
        type: String,
        required: true
      }
    }],
    comments: {
      type: String,
      maxlength: [500, 'Comments cannot be more than 500 characters']
    },
    grade: {
      type: Number,
      min: [0, 'Grade cannot be negative']
    },
    feedback: {
      type: String,
      maxlength: [1000, 'Feedback cannot be more than 1000 characters']
    },
    status: {
      type: String,
      enum: ['submitted', 'late', 'graded', 'returned'],
      default: 'submitted'
    }
  }],
  createdBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  }
});

// Create index for course
AssignmentSchema.index({ course: 1 });

// Create index for dueDate
AssignmentSchema.index({ dueDate: 1 });

// Create index for createdBy
AssignmentSchema.index({ createdBy: 1 });

// Virtual for status (upcoming, active, past)
AssignmentSchema.virtual('status').get(function() {
  const now = new Date();
  if (this.dueDate > now) {
    return 'upcoming';
  } else {
    return 'past';
  }
});

// Middleware to set submission status based on due date
AssignmentSchema.pre('save', function(next) {
  if (this.isModified('submissions')) {
    this.submissions.forEach(submission => {
      if (submission.submissionDate > this.dueDate && submission.status === 'submitted') {
        submission.status = 'late';
      }
    });
  }
  next();
});

module.exports = mongoose.model('Assignment', AssignmentSchema);