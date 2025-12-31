import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Guest.css';

const GuestAdmin = () => {
  const navigate = useNavigate();
  
  // Admin information state
  const [adminInfo] = useState({
    name: 'Guest Admin',
    role: 'Administrator (Guest Access)'
  });
  
  // Dashboard statistics
  const [stats] = useState({
    totalStudents: 250,
    totalFaculty: 15,
    totalCourses: 25,
    activeUsers: 180
  });
  
  // Recent activities
  const [recentActivities] = useState([
    { id: 1, type: 'user', action: 'New User Registered', details: 'John Smith registered as a student', timestamp: '1 hour ago' },
    { id: 2, type: 'course', action: 'Course Created', details: 'New course "Advanced Machine Learning" added', timestamp: '3 hours ago' },
    { id: 3, type: 'faculty', action: 'Faculty Assigned', details: 'Dr. Emily Johnson assigned to CS302', timestamp: '1 day ago' },
    { id: 4, type: 'system', action: 'System Update', details: 'System maintenance completed successfully', timestamp: '2 days ago' },
  ]);
  
  // System notifications
  const [notifications] = useState([
    { id: 1, message: 'Student registration for Fall 2023 is now open', priority: 'high' },
    { id: 2, message: 'Faculty evaluation forms due by June 30th', priority: 'medium' },
    { id: 3, message: 'System maintenance scheduled for June 15th', priority: 'medium' },
    { id: 4, message: 'New curriculum approval pending', priority: 'low' },
  ]);

  return (
    <div className="admin-dashboard">
      <div className="guest-banner">
        <div className="guest-banner-content">
          <h2>Guest Admin View</h2>
          <p>You are viewing Acadlytic as a guest administrator. Some features are limited.</p>
          <Link to="/" className="guest-login-btn">Sign in for full access</Link>
        </div>
      </div>
      
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <div className="admin-info">
          <h3>{adminInfo.name}</h3>
          <p>{adminInfo.role}</p>
        </div>
      </div>
      
      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>{stats.totalStudents}</h3>
          <p>Total Students</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalFaculty}</h3>
          <p>Faculty Members</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalCourses}</h3>
          <p>Active Courses</p>
        </div>
        <div className="stat-card">
          <h3>{stats.activeUsers}</h3>
          <p>Active Users</p>
        </div>
      </div>
      
      <div className="dashboard-content">
        <div className="dashboard-section">
          <h2>Recent Activities</h2>
          <div className="activity-list">
            {recentActivities.map(activity => (
              <div key={activity.id} className={`activity-item ${activity.type}`}>
                <div className="activity-icon">
                  {activity.type === 'user' && <i className="fas fa-user"></i>}
                  {activity.type === 'course' && <i className="fas fa-book"></i>}
                  {activity.type === 'faculty' && <i className="fas fa-chalkboard-teacher"></i>}
                  {activity.type === 'system' && <i className="fas fa-cogs"></i>}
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
          <h2>System Notifications</h2>
          <div className="notification-list">
            {notifications.map(notification => (
              <div key={notification.id} className={`notification-item priority-${notification.priority}`}>
                <div className="notification-icon">
                  {notification.priority === 'high' && <i className="fas fa-exclamation-circle"></i>}
                  {notification.priority === 'medium' && <i className="fas fa-info-circle"></i>}
                  {notification.priority === 'low' && <i className="fas fa-bell"></i>}
                </div>
                <div className="notification-details">
                  <p>{notification.message}</p>
                  <span className="notification-priority">{notification.priority.charAt(0).toUpperCase() + notification.priority.slice(1)} Priority</span>
                </div>
              </div>
            ))}
          </div>
          <div className="guest-note">
            <p>Note: As a guest, you cannot modify system settings or user information.</p>
          </div>
        </div>
      </div>
      
      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <button onClick={() => navigate('/guest/admin/users')} className="guest-action-btn">View Users</button>
          <button onClick={() => navigate('/guest/admin/courses')} className="guest-action-btn">View Courses</button>
          <button onClick={() => navigate('/guest/admin/faculty')} className="guest-action-btn">View Faculty</button>
          <button onClick={() => navigate('/guest/admin/reports')} className="guest-action-btn">View Reports</button>
        </div>
        <div className="guest-note">
          <p>Note: In guest mode, you can only view sample data. Changes will not be saved.</p>
        </div>
      </div>
    </div>
  );
};

export default GuestAdmin;