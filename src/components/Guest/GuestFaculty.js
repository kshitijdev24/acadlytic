import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Guest.css';

const GuestFaculty = () => {
  const navigate = useNavigate();
  
  // Faculty information state
  const [facultyInfo] = useState({
    name: 'Guest Faculty',
    department: 'Computer Science',
    role: 'Faculty (Guest Access)'
  });
  
  // Dashboard statistics
  const [stats] = useState({
    totalCourses: 3,
    totalStudents: 85,
    activeAssignments: 5,
    pendingGrades: 12
  });
  
  // Recent activities
  const [recentActivities] = useState([
    { id: 1, type: 'assignment', action: 'Assignment Created', details: 'Created "Database Design Project" for CS301', timestamp: '2 hours ago' },
    { id: 2, type: 'grade', action: 'Grades Updated', details: 'Updated grades for CS101 midterm exam', timestamp: '1 day ago' },
    { id: 3, type: 'course', action: 'Course Material Updated', details: 'Added new lecture notes to CS202', timestamp: '2 days ago' },
    { id: 4, type: 'student', action: 'Student Query Resolved', details: 'Answered question from Emily Brown about assignment', timestamp: '3 days ago' },
  ]);
  
  // Pending tasks
  const [pendingTasks] = useState([
    { id: 1, task: 'Grade CS101 assignments', deadline: '2023-06-10', priority: 'High' },
    { id: 2, task: 'Prepare lecture slides for next week', deadline: '2023-06-15', priority: 'High' },
    { id: 3, task: 'Respond to student queries in the forum', deadline: '2023-06-12', priority: 'Medium' },
    { id: 4, task: 'Update course materials for Programming Fundamentals', deadline: '2023-06-25', priority: 'Medium' },
    { id: 5, task: 'Office hours - Tuesday 2-4pm', deadline: '2023-06-18', priority: 'Low' },
  ]);

  return (
    <div className="admin-dashboard">
      <div className="guest-banner">
        <div className="guest-banner-content">
          <h2>Guest Faculty View</h2>
          <p>You are viewing Acadlytic as a guest faculty member. Some features are limited.</p>
          <Link to="/" className="guest-login-btn">Sign in for full access</Link>
        </div>
      </div>
      
      <div className="dashboard-header">
        <h1>Faculty Dashboard</h1>
        <div className="admin-info">
          <h3>{facultyInfo.name}</h3>
          <p>{facultyInfo.department} Department | {facultyInfo.role}</p>
        </div>
      </div>
      
      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>{stats.totalCourses}</h3>
          <p>My Courses</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalStudents}</h3>
          <p>Total Students</p>
        </div>
        <div className="stat-card">
          <h3>{stats.activeAssignments}</h3>
          <p>Active Assignments</p>
        </div>
        <div className="stat-card">
          <h3>{stats.pendingGrades}</h3>
          <p>Pending Grades</p>
        </div>
      </div>
      
      <div className="dashboard-content">
        <div className="dashboard-section">
          <h2>Recent Activities</h2>
          <div className="activity-list">
            {recentActivities.map(activity => (
              <div key={activity.id} className={`activity-item ${activity.type}`}>
                <div className="activity-icon">
                  {activity.type === 'course' && <i className="fas fa-book"></i>}
                  {activity.type === 'student' && <i className="fas fa-user-graduate"></i>}
                  {activity.type === 'assignment' && <i className="fas fa-tasks"></i>}
                  {activity.type === 'grade' && <i className="fas fa-chart-bar"></i>}
                  {activity.type === 'announcement' && <i className="fas fa-bullhorn"></i>}
                </div>
                <div className="activity-details">
                  <h4>{activity.action}</h4>
                  <p>{activity.details}</p>
                  <span className="activity-time">{activity.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="dashboard-section">
          <h2>Pending Tasks</h2>
          <div className="task-list">
            {pendingTasks.map(task => (
              <div key={task.id} className={`task-item priority-${task.priority.toLowerCase()}`}>
                <div className="task-details">
                  <h4>{task.task}</h4>
                  <p>Deadline: {task.deadline}</p>
                  <span className="task-priority">Priority: {task.priority}</span>
                </div>
                <button 
                  className="task-complete-btn disabled"
                  title="Feature not available in guest mode"
                >
                  Mark Complete
                </button>
              </div>
            ))}
          </div>
          <div className="guest-note">
            <p>Note: As a guest, you cannot modify tasks or update course information.</p>
          </div>
        </div>
      </div>
      
      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <button onClick={() => navigate('/guest/faculty/courses')} className="guest-action-btn">View Courses</button>
          <button onClick={() => navigate('/guest/faculty/students')} className="guest-action-btn">View Students</button>
          <button onClick={() => navigate('/guest/faculty/assignments')} className="guest-action-btn">View Assignments</button>
          <button onClick={() => navigate('/guest/faculty/grades')} className="guest-action-btn">View Grades</button>
        </div>
        <div className="guest-note">
          <p>Note: In guest mode, you can only view sample data. Changes will not be saved.</p>
        </div>
      </div>
    </div>
  );
};

export default GuestFaculty;