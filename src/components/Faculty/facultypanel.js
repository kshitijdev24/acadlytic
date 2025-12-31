import React, { useState } from 'react';

const FacultyPanel = () => {
  // Sample data for demonstration
  const [courses, setCourses] = useState([
    { id: 1, code: 'CS101', name: 'Introduction to Computer Science', students: 35, avgGrade: 'B+' },
    { id: 2, code: 'CS202', name: 'Data Structures and Algorithms', students: 28, avgGrade: 'B' },
    { id: 3, code: 'CS301', name: 'Database Systems', students: 22, avgGrade: 'B-' },
  ]);

  const [students, setStudents] = useState([
    { id: 1, name: 'John Doe', studentId: 'S10001', course: 'CS101', attendance: '92%', grade: 'A-' },
    { id: 2, name: 'Jane Smith', studentId: 'S10002', course: 'CS101', attendance: '88%', grade: 'B+' },
    { id: 3, name: 'Michael Johnson', studentId: 'S10015', course: 'CS101', attendance: '95%', grade: 'A' },
    { id: 4, name: 'Emily Brown', studentId: 'S10023', course: 'CS202', attendance: '85%', grade: 'B' },
    { id: 5, name: 'David Wilson', studentId: 'S10045', course: 'CS202', attendance: '78%', grade: 'C+' },
  ]);

  const [assignments, setAssignments] = useState([
    { id: 1, title: 'Programming Assignment 3', course: 'CS101', dueDate: '2023-06-15', submissionCount: 30 },
    { id: 2, title: 'Database Design Project', course: 'CS301', dueDate: '2023-06-22', submissionCount: 18 },
    { id: 3, title: 'Algorithm Analysis', course: 'CS202', dueDate: '2023-06-10', submissionCount: 25 },
  ]);

  // State for active tab
  const [activeTab, setActiveTab] = useState('courses');

  // Function to handle tab switching
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  return (
    <div className="container">
      <h1 className="page-title">Faculty Dashboard</h1>
      
      {/* Tab Navigation */}
      <div style={{ marginBottom: '1.5rem' }}>
        <button 
          className={`btn ${activeTab === 'courses' ? 'btn-primary' : ''}`}
          onClick={() => handleTabChange('courses')}
          style={{ marginRight: '0.5rem' }}
        >
          Courses
        </button>
        <button 
          className={`btn ${activeTab === 'students' ? 'btn-primary' : ''}`}
          onClick={() => handleTabChange('students')}
          style={{ marginRight: '0.5rem' }}
        >
          Students
        </button>
        <button 
          className={`btn ${activeTab === 'assignments' ? 'btn-primary' : ''}`}
          onClick={() => handleTabChange('assignments')}
        >
          Assignments
        </button>
      </div>
      
      {/* Courses Tab */}
      {activeTab === 'courses' && (
        <div className="dashboard-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2>My Courses</h2>
            <button className="btn btn-primary">Add New Course</button>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Course Code</th>
                <th>Course Name</th>
                <th>Students</th>
                <th>Average Grade</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map(course => (
                <tr key={course.id}>
                  <td>{course.code}</td>
                  <td>{course.name}</td>
                  <td>{course.students}</td>
                  <td>{course.avgGrade}</td>
                  <td>
                    <button className="btn" style={{ marginRight: '0.5rem' }}>Edit</button>
                    <button className="btn">View Details</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {/* Students Tab */}
      {activeTab === 'students' && (
        <div className="dashboard-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2>Student Performance</h2>
            <div>
              <select className="form-control" style={{ width: 'auto', display: 'inline-block', marginRight: '0.5rem' }}>
                <option value="">All Courses</option>
                <option value="CS101">CS101</option>
                <option value="CS202">CS202</option>
                <option value="CS301">CS301</option>
              </select>
              <button className="btn btn-primary">Export Data</button>
            </div>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Course</th>
                <th>Attendance</th>
                <th>Current Grade</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map(student => (
                <tr key={student.id}>
                  <td>{student.studentId}</td>
                  <td>{student.name}</td>
                  <td>{student.course}</td>
                  <td>{student.attendance}</td>
                  <td>{student.grade}</td>
                  <td>
                    <button className="btn">View Profile</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {/* Assignments Tab */}
      {activeTab === 'assignments' && (
        <div className="dashboard-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2>Assignments</h2>
            <button className="btn btn-primary">Create Assignment</button>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Course</th>
                <th>Due Date</th>
                <th>Submissions</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map(assignment => (
                <tr key={assignment.id}>
                  <td>{assignment.title}</td>
                  <td>{assignment.course}</td>
                  <td>{assignment.dueDate}</td>
                  <td>{assignment.submissionCount}/{courses.find(c => c.code === assignment.course)?.students || 0}</td>
                  <td>
                    <button className="btn" style={{ marginRight: '0.5rem' }}>Edit</button>
                    <button className="btn" style={{ marginRight: '0.5rem' }}>Grade</button>
                    <button className="btn">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default FacultyPanel;