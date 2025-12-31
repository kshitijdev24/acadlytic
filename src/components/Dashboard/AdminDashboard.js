import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [adminInfo, setAdminInfo] = useState({
    name: '',
    department: '',
    role: 'Admin'
  });
  
  const [stats, setStats] = useState({
    totalStudents: 1250,
    totalCourses: 48,
    activeAssignments: 32,
    pendingQueries: 15
  });
  
  const [recentActivities, setRecentActivities] = useState([
    { id: 1, type: 'course', action: 'New course added', details: 'Advanced Database Systems', timestamp: '2 hours ago' },
    { id: 2, type: 'student', action: 'Student enrollment', details: '15 new students enrolled in Computer Networks', timestamp: '5 hours ago' },
    { id: 3, type: 'assignment', action: 'Assignment deadline updated', details: 'Data Structures Project deadline extended', timestamp: '1 day ago' },
    { id: 4, type: 'query', action: 'Query resolved', details: 'Resolved 8 student queries about the upcoming exams', timestamp: '1 day ago' },
    { id: 5, type: 'announcement', action: 'Announcement published', details: 'End semester examination schedule published', timestamp: '2 days ago' },
  ]);
  
  const [pendingTasks, setPendingTasks] = useState([
    { id: 1, task: 'Review assignment submissions for Data Structures', deadline: '2023-06-15', priority: 'High' },
    { id: 2, task: 'Prepare question paper for mid-term exams', deadline: '2023-06-20', priority: 'High' },
    { id: 3, task: 'Respond to student queries in the forum', deadline: '2023-06-12', priority: 'Medium' },
    { id: 4, task: 'Update course materials for Programming Fundamentals', deadline: '2023-06-25', priority: 'Medium' },
    { id: 5, task: 'Schedule faculty meeting for curriculum review', deadline: '2023-06-18', priority: 'Low' },
  ]);

  useEffect(() => {
    // Check if user is authenticated as admin
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    const userType = localStorage.getItem('userType');
    
    if (!isAuthenticated || userType !== 'admin') {
      navigate('/login');
      return;
    }
    
    // Load admin info from localStorage (in a real app, this would come from an API)
    const userName = localStorage.getItem('userName') || 'Admin User';
    const userDepartment = localStorage.getItem('userDepartment') || 'Computer Science';
    
    setAdminInfo({
      name: userName,
      department: userDepartment,
      role: 'Admin'
    });
  }, [navigate]);

  const handleTaskComplete = (taskId) => {
    setPendingTasks(pendingTasks.filter(task => task.id !== taskId));
  };

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <div className="admin-info">
          <h3>{adminInfo.name}</h3>
          <p>{adminInfo.department} Department | {adminInfo.role}</p>
        </div>
      </div>
      
      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>{stats.totalStudents}</h3>
          <p>Total Students</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalCourses}</h3>
          <p>Total Courses</p>
        </div>
        <div className="stat-card">
          <h3>{stats.activeAssignments}</h3>
          <p>Active Assignments</p>
        </div>
        <div className="stat-card">
          <h3>{stats.pendingQueries}</h3>
          <p>Pending Queries</p>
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
                  {activity.type === 'query' && <i className="fas fa-question-circle"></i>}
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
                  className="task-complete-btn" 
                  onClick={() => handleTaskComplete(task.id)}
                >
                  Mark Complete
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <button onClick={() => navigate('/admin/courses')}>Manage Courses</button>
          <button onClick={() => navigate('/admin/students')}>View Students</button>
          <button onClick={() => navigate('/admin/assignments')}>Manage Assignments</button>
          <button onClick={() => navigate('/admin/announcements')}>Create Announcement</button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;