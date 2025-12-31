import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const FacultyDashboard = () => {
  const navigate = useNavigate();
  
  // Faculty information state
  const [facultyInfo, setFacultyInfo] = useState({
    name: '',
    department: '',
    role: 'Faculty'
  });
  
  // Dashboard statistics
  const [stats, setStats] = useState({
    totalCourses: 3,
    totalStudents: 85,
    activeAssignments: 5,
    pendingGrades: 12
  });
  
  // Recent activities
  const [recentActivities, setRecentActivities] = useState([
    { id: 1, type: 'assignment', action: 'Assignment Created', details: 'Created "Database Design Project" for CS301', timestamp: '2 hours ago' },
    { id: 2, type: 'grade', action: 'Grades Updated', details: 'Updated grades for CS101 midterm exam', timestamp: '1 day ago' },
    { id: 3, type: 'course', action: 'Course Material Updated', details: 'Added new lecture notes to CS202', timestamp: '2 days ago' },
    { id: 4, type: 'student', action: 'Student Query Resolved', details: 'Answered question from Emily Brown about assignment', timestamp: '3 days ago' },
  ]);
  
  // Pending tasks
  const [pendingTasks, setPendingTasks] = useState([
    { id: 1, task: 'Grade CS101 assignments', deadline: '2023-06-10', priority: 'High' },
    { id: 2, task: 'Prepare lecture slides for next week', deadline: '2023-06-15', priority: 'High' },
    { id: 3, task: 'Respond to student queries in the forum', deadline: '2023-06-12', priority: 'Medium' },
    { id: 4, task: 'Update course materials for Programming Fundamentals', deadline: '2023-06-25', priority: 'Medium' },
    { id: 5, task: 'Office hours - Tuesday 2-4pm', deadline: '2023-06-18', priority: 'Low' },
  ]);

  useEffect(() => {
    // Check if user is authenticated as faculty
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    const userType = localStorage.getItem('userType');
    
    if (!isAuthenticated || userType !== 'faculty') {
      navigate('/login');
      return;
    }
    
    // Load faculty info from localStorage (in a real app, this would come from an API)
    const userName = localStorage.getItem('userName') || 'Faculty User';
    const userDepartment = localStorage.getItem('userDepartment') || 'Computer Science';
    
    setFacultyInfo({
      name: userName,
      department: userDepartment,
      role: 'Faculty'
    });
  }, [navigate]);

  const handleTaskComplete = (taskId) => {
    setPendingTasks(pendingTasks.filter(task => task.id !== taskId));
  };

  return (
    <div className="admin-dashboard">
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
          <button onClick={() => navigate('/faculty/courses')}>Manage Courses</button>
          <button onClick={() => navigate('/faculty/students')}>View Students</button>
          <button onClick={() => navigate('/faculty/assignments')}>Manage Assignments</button>
          <button onClick={() => navigate('/faculty/grades')}>Grade Assignments</button>
        </div>
      </div>
    </div>
  );
};

export default FacultyDashboard;