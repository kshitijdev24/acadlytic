import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/api';
import './Auth.css';

const Login = () => {
  const navigate = useNavigate();
  const [userType, setUserType] = useState('student');
  const [credentials, setCredentials] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCredentials({
      ...credentials,
      [name]: value
    });
  };

  const handleUserTypeChange = (type) => {
    setUserType(type);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!credentials.email || !credentials.password) {
      setError('Please fill in all fields');
      return;
    }

    try {
      // Call the login API
      const response = await authService.login(credentials.email, credentials.password);
      
      // Navigate based on user role
      if (response.data.user.role === 'student') {
        navigate('/student/dashboard');
      } else if (response.data.user.role === 'faculty') {
        navigate('/faculty/dashboard');
      } else {
        navigate('/admin/dashboard');
      }
    } catch (error) {
      // Handle API errors
      setError(error.response?.data?.error || 'Login failed. Please try again.');
      
      // For demo purposes, allow login with hardcoded credentials if server is not running
      if (!error.response) {
        if (userType === 'student' && credentials.email === 'student@example.com' && credentials.password === 'password') {
          localStorage.setItem('userType', 'student');
          localStorage.setItem('userEmail', credentials.email);
          localStorage.setItem('userName', 'Demo Student');
          localStorage.setItem('isAuthenticated', 'true');
          navigate('/student/dashboard');
        } else if (userType === 'admin' && credentials.email === 'admin@example.com' && credentials.password === 'password') {
          localStorage.setItem('userType', 'admin');
          localStorage.setItem('userEmail', credentials.email);
          localStorage.setItem('userName', 'Demo Admin');
          localStorage.setItem('isAuthenticated', 'true');
          navigate('/admin/dashboard');
        } else if (userType === 'admin' && credentials.email === 'faculty@example.com' && credentials.password === 'password') {
          localStorage.setItem('userType', 'faculty');
          localStorage.setItem('userEmail', credentials.email);
          localStorage.setItem('userName', 'Demo Faculty');
          localStorage.setItem('userDepartment', 'Computer Science');
          localStorage.setItem('isAuthenticated', 'true');
          navigate('/faculty/dashboard');
        } else {
          setError('Invalid credentials');
        }
      }
    }
  };

  const handleGuestAccess = () => {
    // Set guest user information in localStorage
    localStorage.setItem('userType', userType);
    localStorage.setItem('userEmail', `guest-${userType}@example.com`);
    localStorage.setItem('userName', `Guest ${userType === 'student' ? 'Student' : userType === 'faculty' ? 'Faculty' : 'Admin'}`);
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('isGuest', 'true');
    
    // Add department for faculty guest
    if (userType === 'faculty') {
      localStorage.setItem('userDepartment', 'Computer Science');
    }
    
    // Navigate based on user type
    if (userType === 'student') {
      navigate('/guest/student');
    } else if (userType === 'faculty') {
      navigate('/guest/faculty');
    } else {
      navigate('/guest/admin');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Acadlytic</h1>
          <p>Academic Management System</p>
        </div>
        
        <div className="user-type-selector">
          <button 
            className={`user-type-btn ${userType === 'student' ? 'active' : ''}`}
            onClick={() => handleUserTypeChange('student')}
          >
            Student
          </button>
          <button 
            className={`user-type-btn ${userType === 'admin' ? 'active' : ''}`}
            onClick={() => handleUserTypeChange('admin')}
          >
            Admin
          </button>
          <button 
            className={`user-type-btn ${userType === 'faculty' ? 'active' : ''}`}
            onClick={() => handleUserTypeChange('faculty')}
          >
            Faculty
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <h2>Login as {userType === 'student' ? 'Student' : userType === 'faculty' ? 'Faculty' : 'Admin'}</h2>
          
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={credentials.email}
              onChange={handleInputChange}
              placeholder={`Enter your ${userType} email`}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={credentials.password}
              onChange={handleInputChange}
              placeholder="Enter your password"
              required
            />
          </div>
          
          <button type="submit" className="auth-btn">
            Login
          </button>
          
          <div className="guest-access">
            <p>or</p>
            <button type="button" className="guest-btn" onClick={handleGuestAccess}>
              Enter as Guest {userType === 'student' ? 'Student' : userType === 'faculty' ? 'Faculty' : 'Admin'}
            </button>
          </div>
        </form>
        
        <div className="auth-footer">
          <p>Don't have an account? <a href="/signup">Sign Up</a></p>
          
          {/* Demo credentials */}
          <div className="demo-credentials">
            <p><strong>Demo Credentials:</strong></p>
            {userType === 'student' ? (
              <p>Email: student@example.com<br />Password: password</p>
            ) : userType === 'faculty' ? (
              <p>Email: faculty@example.com<br />Password: password</p>
            ) : (
              <div>
                <p>Admin Email: admin@example.com<br />Password: password</p>
                <p>Faculty Email: faculty@example.com<br />Password: password</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;