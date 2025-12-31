const mongoose = require('mongoose');

const AnnouncementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  content: {
    type: String,
    required: [true, 'Please add content'],
    maxlength: [2000, 'Content cannot be more than 2000 characters']
  },
  author: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  course: {
    type: mongoose.Schema.ObjectId,
    ref: 'Course'
    // Not required - can be a general announcement
  },
  targetAudience: {
    type: String,
    enum: ['all', 'students', 'faculty', 'admin'],
    default: 'all'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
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
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date
    // Optional expiration date
  },
  isActive: {
    type: Boolean,
    default: true
  },
  views: [{
    user: {
      type: mongoose.Schema.ObjectId,
      ref: 'User'
    },
    viewedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Create index for author
AnnouncementSchema.index({ author: 1 });

// Create index for course
AnnouncementSchema.index({ course: 1 });

// Create index for createdAt
AnnouncementSchema.index({ createdAt: -1 });

// Create index for targetAudience
AnnouncementSchema.index({ targetAudience: 1 });

// Create index for priority
AnnouncementSchema.index({ priority: 1 });

// Virtual for viewCount
AnnouncementSchema.virtual('viewCount').get(function() {
  return this.views.length;
});

// Virtual for isExpired
AnnouncementSchema.virtual('isExpired').get(function() {
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
});

// Pre-save middleware to check if announcement is active
AnnouncementSchema.pre('save', function(next) {
  if (this.expiresAt && new Date() > this.expiresAt) {
    this.isActive = false;
  }
  next();
});

module.exports = mongoose.model('Announcement', AnnouncementSchema);