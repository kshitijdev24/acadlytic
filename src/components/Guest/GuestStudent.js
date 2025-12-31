import React from 'react';
import { Link } from 'react-router-dom';
import './Guest.css';

const GuestStudent = () => {
  // Sample data for demonstration
  const courses = [
    { id: 1, name: 'Introduction to Computer Science', code: 'CS101', grade: 'A-', credits: 3 },
    { id: 2, name: 'Calculus I', code: 'MATH201', grade: 'B+', credits: 4 },
    { id: 3, name: 'Physics for Engineers', code: 'PHYS101', grade: 'A', credits: 4 },
    { id: 4, name: 'Academic Writing', code: 'ENG101', grade: 'B', credits: 3 },
  ];

  const assignments = [
    { id: 1, title: 'Programming Assignment 3', course: 'CS101', dueDate: '2023-06-15', status: 'pending' },
    { id: 2, title: 'Lab Report 2', course: 'PHYS101', dueDate: '2023-06-10', status: 'completed' },
  ];

  const announcements = [
    { id: 1, title: 'Final Exam Schedule Posted', date: '2023-05-30' },
    { id: 2, title: 'Summer Registration Open', date: '2023-05-28' },
  ];

  // Calculate current GPA
  const calculateGPA = () => {
    const gradePoints = {
      'A+': 4.0, 'A': 4.0, 'A-': 3.7,
      'B+': 3.3, 'B': 3.0, 'B-': 2.7,
      'C+': 2.3, 'C': 2.0, 'C-': 1.7,
      'D+': 1.3, 'D': 1.0, 'D-': 0.7,
      'F': 0.0
    };

    let totalPoints = 0;
    let totalCredits = 0;

    courses.forEach(course => {
      totalPoints += gradePoints[course.grade] * course.credits;
      totalCredits += course.credits;
    });

    return (totalPoints / totalCredits).toFixed(2);
  };

  return (
    <div className="container">
      <div className="guest-banner">
        <div className="guest-banner-content">
          <h2>Guest Student View</h2>
          <p>You are viewing Acadlytic as a guest student. Some features are limited.</p>
          <Link to="/" className="guest-login-btn">Sign in for full access</Link>
        </div>
      </div>
      
      <h1 className="page-title">Student Dashboard</h1>
      
      <div className="dashboard-card">
        <h2>Academic Overview</h2>
        <p>Current GPA: <strong>{calculateGPA()}</strong></p>
        <p>Completed Credits: <strong>{courses.reduce((sum, course) => sum + course.credits, 0)}</strong></p>
      </div>

      <div className="dashboard-card">
        <h2>Current Courses</h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Course Code</th>
              <th>Course Name</th>
              <th>Grade</th>
              <th>Credits</th>
            </tr>
          </thead>
          <tbody>
            {courses.map(course => (
              <tr key={course.id}>
                <td>{course.code}</td>
                <td>{course.name}</td>
                <td>{course.grade}</td>
                <td>{course.credits}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="dashboard-card">
        <h2>Upcoming Assignments</h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Course</th>
              <th>Due Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map(assignment => (
              <tr key={assignment.id}>
                <td>{assignment.title}</td>
                <td>{assignment.course}</td>
                <td>{assignment.dueDate}</td>
                <td>
                  <span className={`status-badge status-${assignment.status}`}>
                    {assignment.status.charAt(0).toUpperCase() + assignment.status.slice(1)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="guest-note">
          <p>Note: As a guest, you cannot submit assignments or view detailed course materials.</p>
        </div>
      </div>

      <div className="dashboard-card">
        <h2>Announcements</h2>
        {announcements.map(announcement => (
          <div key={announcement.id} style={{ marginBottom: '1rem' }}>
            <h3>{announcement.title}</h3>
            <p>Posted on: {announcement.date}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GuestStudent;