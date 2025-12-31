import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authService } from '../../services/api';
import NotificationCenter from '../Notifications/NotificationCenter';
import './Navigation.css';

const Navigation = ({ userType }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isGuest = localStorage.getItem('isGuest') === 'true';
  
  // Handle logout
  const handleLogout = async () => {
    try {
      // Call the logout API
      await authService.logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
      // Even if API call fails, clear local storage and redirect
      localStorage.removeItem('token');
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('userType');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('userName');
      navigate('/login');
    }
  };
  
  // Navigation items based on user type
  const studentNavItems = [
    { path: '/student/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/student/gpa-prediction', label: 'GPA Prediction', icon: '📈' },
    { path: '/student/assignments', label: 'Assignments', icon: '📝' },
    { path: '/student/calendar', label: 'Calendar', icon: '📅' },
    { path: '/student/support', label: 'Doubt Support', icon: '❓' },
  ];

  const adminNavItems = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/admin/faculty', label: 'Faculty Panel', icon: '👨‍🏫' },
    { path: '/admin/courses', label: 'Manage Courses', icon: '📚' },
    { path: '/admin/students', label: 'View Students', icon: '👨‍🎓' },
    { path: '/admin/assignments', label: 'Assignments', icon: '📝' },
  ];

  const facultyNavItems = [
    { path: '/faculty/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/faculty/courses', label: 'My Courses', icon: '📚' },
    { path: '/faculty/students', label: 'Students', icon: '👨‍🎓' },
    { path: '/faculty/assignments', label: 'Assignments', icon: '📝' },
    { path: '/faculty/grades', label: 'Grade Management', icon: '📈' },
  ];
  
  // Guest navigation items
  const guestStudentNavItems = [
    { path: '/guest/student', label: 'Dashboard', icon: '📊' },
  ];
  
  const guestFacultyNavItems = [
    { path: '/guest/faculty', label: 'Dashboard', icon: '📊' },
  ];
  
  const guestAdminNavItems = [
    { path: '/guest/admin', label: 'Dashboard', icon: '📊' },
    { path: '/guest/admin/users', label: 'Users', icon: '👥' },
    { path: '/guest/admin/courses', label: 'Courses', icon: '📚' },
    { path: '/guest/admin/faculty', label: 'Faculty', icon: '👨‍🏫' },
    { path: '/guest/admin/reports', label: 'Reports', icon: '📊' },
  ];
  
  // Select the appropriate navigation items based on user type and guest status
  let navItems;
  if (isGuest) {
    if (userType === 'student') {
      navItems = guestStudentNavItems;
    } else if (userType === 'faculty') {
      navItems = guestFacultyNavItems;
    } else {
      navItems = guestAdminNavItems;
    }
  } else {
    if (userType === 'student') {
      navItems = studentNavItems;
    } else if (userType === 'faculty') {
      navItems = facultyNavItems;
    } else {
      navItems = adminNavItems;
    }
  }
  
  // Get user name from localStorage
  const userName = localStorage.getItem('userName') || (userType === 'student' ? 'Student' : userType === 'faculty' ? 'Faculty' : 'Admin');
  
  return (
    <nav className="nav-header">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontWeight: 'bold', fontSize: '1.5rem' }}>Acadlytic</div>
          
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            {navItems.map((item) => (
              <Link 
                key={item.path} 
                to={item.path}
                style={{ 
                  textDecoration: 'none',
                  color: location.pathname === item.path ? '#3b82f6' : '#4b5563',
                  fontWeight: location.pathname === item.path ? 'bold' : 'normal',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ 
              backgroundColor: isGuest ? '#fef3c7' : '#e2e8f0', 
              padding: '0.5rem 0.75rem', 
              borderRadius: '9999px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <span style={{ fontSize: '1.25rem' }}>{isGuest ? '👥' : '👤'}</span>
              <span>{userName} ({userType === 'student' ? 'Student' : userType === 'faculty' ? 'Faculty' : 'Admin'}){isGuest && ' (Guest)'}</span>
            </span>
            {!isGuest && <NotificationCenter />}
            <button 
              onClick={isGuest ? () => navigate('/login') : handleLogout}
              style={{
                backgroundColor: isGuest ? '#3b82f6' : '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                padding: '0.5rem 0.75rem',
                cursor: 'pointer',
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem'
              }}
            >
              <span>{isGuest ? '🔑' : '🚪'}</span>
              <span>{isGuest ? 'Sign In' : 'Logout'}</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;