const mongoose = require('mongoose');

const GradeSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'Please add a student']
  },
  course: {
    type: mongoose.Schema.ObjectId,
    ref: 'Course',
    required: [true, 'Please add a course']
  },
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
  letterGrade: {
    type: String,
    required: [true, 'Please add a letter grade'],
    enum: ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F', 'W', 'I']
  },
  numericalGrade: {
    type: Number,
    min: [0, 'Numerical grade cannot be negative'],
    max: [100, 'Numerical grade cannot exceed 100']
  },
  gradePoints: {
    type: Number,
    min: [0, 'Grade points cannot be negative'],
    max: [4.3, 'Grade points cannot exceed 4.3']
  },
  comments: {
    type: String,
    maxlength: [500, 'Comments cannot be more than 500 characters']
  },
  issuedBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'Please add the issuer']
  },
  issuedAt: {
    type: Date,
    default: Date.now
  },
  lastModified: {
    type: Date,
    default: Date.now
  }
});

// Create compound index for student and course (unique)
GradeSchema.index({ student: 1, course: 1 }, { unique: true });

// Create index for student
GradeSchema.index({ student: 1 });

// Create index for course
GradeSchema.index({ course: 1 });

// Create compound index for semester and year
GradeSchema.index({ semester: 1, year: 1 });

// Middleware to set gradePoints based on letterGrade
GradeSchema.pre('save', function(next) {
  if (this.isModified('letterGrade')) {
    // Set grade points based on letter grade
    const gradePointMap = {
      'A+': 4.3,
      'A': 4.0,
      'A-': 3.7,
      'B+': 3.3,
      'B': 3.0,
      'B-': 2.7,
      'C+': 2.3,
      'C': 2.0,
      'C-': 1.7,
      'D+': 1.3,
      'D': 1.0,
      'D-': 0.7,
      'F': 0.0,
      'W': null, // Withdrawal, no grade points
      'I': null  // Incomplete, no grade points
    };
    
    this.gradePoints = gradePointMap[this.letterGrade];
  }
  
  // Update lastModified date
  this.lastModified = Date.now();
  
  next();
});

// Static method to calculate GPA for a student
GradeSchema.statics.calculateGPA = async function(studentId, semesterFilter, yearFilter) {
  const query = { student: studentId };
  
  // Add semester and year filters if provided
  if (semesterFilter) query.semester = semesterFilter;
  if (yearFilter) query.year = yearFilter;
  
  // Only include grades with grade points (exclude W and I)
  query.gradePoints = { $ne: null };
  
  const grades = await this.find(query).populate({
    path: 'course',
    select: 'credits'
  });
  
  if (grades.length === 0) {
    return {
      gpa: 0,
      totalCredits: 0,
      totalGradePoints: 0
    };
  }
  
  let totalCredits = 0;
  let totalGradePoints = 0;
  
  grades.forEach(grade => {
    if (grade.course && grade.course.credits) {
      totalCredits += grade.course.credits;
      totalGradePoints += grade.gradePoints * grade.course.credits;
    }
  });
  
  const gpa = totalCredits > 0 ? (totalGradePoints / totalCredits).toFixed(2) : 0;
  
  return {
    gpa: parseFloat(gpa),
    totalCredits,
    totalGradePoints
  };
};

module.exports = mongoose.model('Grade', GradeSchema);